'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { ManageHistory, Refresh, Save, UploadFile } from '@mui/icons-material';
import MainLayout from '@/components/Layout/MainLayout';
import axios from '@/lib/axios';
import { useDebounce } from '@/hooks/useDebounce';
import TableSkeleton from '@/components/Loading/TableSkeleton';
import { PurchasePriceDialog } from '@/components/PurchasePriceDialog';
import * as XLSX from 'xlsx';

interface Stok {
  id: string;
  stokKodu: string;
  stokAdi: string;
  marka?: string | null;
  satisFiyati: number;
  alisFiyati: number;
}

interface ExcelErrorRow {
  rowNumber: number;
  stokKodu?: string;
  message: string;
  category: 'validation' | 'api';
}

const normalizeHeaderKey = (key: string) =>
  key
    .trim()
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/Ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/Ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/Ç/g, 'c')
    .replace(/ö/g, 'o')
    .replace(/Ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/Ü/g, 'u')
    .replace(/\s+/g, '');

const extractValue = (row: Record<string, unknown>, keys: string[]) => {
  for (const key of keys) {
    if (key in row) {
      return row[key];
    }
  }
  return undefined;
};

const parsePriceValue = (value: unknown): number | null => {
  if (value == null) return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string') {
    const compact = value.trim().replace(/\s/g, '');
    if (!compact) return null;
    const hasComma = compact.includes(',');
    const hasDot = compact.includes('.');

    let normalized = compact;
    if (hasComma && hasDot) {
      normalized = compact.replace(/\./g, '').replace(/,/g, '.');
    } else if (hasComma) {
      normalized = compact.replace(/,/g, '.');
    }

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const formatDateOnly = (date: Date) => {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const parseExcelDateValue = (value: unknown): string | undefined => {
  if (value == null || value === '') return undefined;
  if (typeof value === 'number') {
    const parsed = (XLSX.SSF as any)?.parse_date_code?.(value);
    if (!parsed) return undefined;
    const date = new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d));
    return Number.isNaN(date.getTime()) ? undefined : formatDateOnly(date);
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : formatDateOnly(value);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const parsedDate = new Date(trimmed);
    return Number.isNaN(parsedDate.getTime()) ? undefined : formatDateOnly(parsedDate);
  }
  return undefined;
};

const toNoteValue = (value: unknown): string | undefined => {
  if (value == null) return undefined;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
  }
  return String(value);
};

export default function SatinAlmaFiyatlariPage() {
  const [stoklar, setStoklar] = useState<Stok[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>(
    { open: false, message: '', severity: 'success' }
  );
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [priceDialogOpen, setPriceDialogOpen] = useState(false);
  const [selectedStok, setSelectedStok] = useState<Stok | null>(null);
  const [excelImporting, setExcelImporting] = useState(false);
  const [excelErrors, setExcelErrors] = useState<ExcelErrorRow[]>([]);
  const [excelReportOpen, setExcelReportOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 400);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stokLookupRef = useRef<Record<string, Stok>>({});

  useEffect(() => {
    void fetchStoklar();
  }, [debouncedSearch]);

  useEffect(() => {
    const next: Record<string, Stok> = {};
    stoklar.forEach((stok) => {
      next[stok.stokKodu] = stok;
    });
    stokLookupRef.current = next;
  }, [stoklar]);

  const fetchStoklar = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/stok', {
        params: {
          limit: 200,
          search: debouncedSearch || undefined,
        },
      });
      const items: Stok[] = response.data?.data ?? [];
      setStoklar(items);
      setDraftPrices((prev) => {
        const next: Record<string, string> = { ...prev };
        items.forEach((stok) => {
          if (next[stok.id] === undefined) {
            next[stok.id] = Number(stok.alisFiyati ?? 0).toString();
          }
        });
        return next;
      });
    } catch (error) {
      console.error('Satın alma fiyatları alınamadı', error);
      setSnackbar({ open: true, severity: 'error', message: 'Satın alma fiyatları yüklenirken hata oluştu.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePriceChange = (stokId: string, value: string) => {
    setDraftPrices((prev) => ({ ...prev, [stokId]: value }));
  };

  const handleOpenPriceDialog = (stok: Stok) => {
    setSelectedStok(stok);
    setPriceDialogOpen(true);
  };

  const handlePriceDialogClose = () => {
    setPriceDialogOpen(false);
    setSelectedStok(null);
  };

  const handleSavePrice = async (stok: Stok) => {
    const rawValue = draftPrices[stok.id];
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed) || parsed < 0) {
      setSnackbar({ open: true, severity: 'error', message: 'Geçerli bir fiyat giriniz.' });
      return;
    }

    setSavingId(stok.id);
    try {
      const now = new Date();
      await axios.post('/price-cards', {
        stokId: stok.id,
        type: 'PURCHASE',
        price: parsed,
        effectiveFrom: formatDateOnly(now),
        note: `Tablodan güncelleme • ${now.toLocaleString('tr-TR')}`,
      });
      setSnackbar({ open: true, severity: 'success', message: `${stok.stokKodu} için satın alma fiyatı güncellendi.` });
      setStoklar((prev) =>
        prev.map((item) => (item.id === stok.id ? { ...item, alisFiyati: parsed } : item))
      );
      setDraftPrices((prev) => ({ ...prev, [stok.id]: parsed.toString() }));
      await fetchStoklar();
    } catch (error: any) {
      console.error('Satın alma fiyatı güncellenemedi', error);
      const message = error?.response?.data?.message ?? 'Fiyat güncellenirken hata oluştu.';
      setSnackbar({ open: true, severity: 'error', message });
    } finally {
      setSavingId(null);
    }
  };

  const filteredStoklar = useMemo(() => stoklar, [stoklar]);

  const handleExcelButtonClick = () => {
    fileInputRef.current?.click();
  };

  const downloadExcelTemplate = () => {
    const template = [
      {
        stokKodu: 'STK-0001',
        price: 1250.5,
        effectiveFrom: formatDateOnly(new Date()),
        effectiveTo: formatDateOnly(new Date(new Date().getFullYear(), 11, 31)),
        note: 'Örnek not',
      },
      {
        stokKodu: 'STK-0002',
        price: 899.99,
        effectiveFrom: '',
        effectiveTo: '',
        note: '',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(template, {
      header: ['stokKodu', 'price', 'effectiveFrom', 'effectiveTo', 'note'],
    });

    worksheet['!cols'] = [
      { wch: 20 },
      { wch: 12 },
      { wch: 26 },
      { wch: 26 },
      { wch: 30 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Satın Alma Fiyatları');
    XLSX.writeFile(workbook, 'satin-alma-fiyatlari-sablon.xlsx');
  };

  const downloadErrorReport = () => {
    if (excelErrors.length === 0) return;

    const rows = excelErrors.map((error, index) => ({
      sira: index + 1,
      satir: error.rowNumber,
      stokKodu: error.stokKodu ?? '',
      kategori: error.category === 'validation' ? 'Doğrulama' : 'API',
      mesaj: error.message,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows, {
      header: ['sira', 'satir', 'stokKodu', 'kategori', 'mesaj'],
    });

    worksheet['!cols'] = [
      { wch: 6 },
      { wch: 8 },
      { wch: 20 },
      { wch: 14 },
      { wch: 60 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Hata Raporu');
    const timestamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
    XLSX.writeFile(workbook, `excel-yukleme-hata-raporu-${timestamp}.xlsx`);
  };

  const getStokByCode = async (stokKodu: string): Promise<Stok | null> => {
    const cached = stokLookupRef.current[stokKodu];
    if (cached) {
      return cached;
    }

    try {
      const response = await axios.get('/stok', {
        params: {
          limit: 5,
          search: stokKodu,
        },
      });
      const items: Stok[] = response.data?.data ?? [];
      const exact = items.find((item) => item.stokKodu === stokKodu);
      if (exact) {
        stokLookupRef.current[stokKodu] = exact;
        return exact;
      }
    } catch (error) {
      console.error(`Stok kodu ${stokKodu} bulunamadı`, error);
    }

    return null;
  };

  const handleExcelUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setExcelErrors([]);
    setExcelReportOpen(false);

    const now = new Date();
    const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59);
    const defaultEffectiveFromDate = formatDateOnly(now);
    const defaultEffectiveToDate = formatDateOnly(endOfYear);

    try {
      setExcelImporting(true);
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!sheet) {
        setSnackbar({ open: true, severity: 'error', message: 'Excel sayfası bulunamadı.' });
        return;
      }

      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null });
      if (rawRows.length === 0) {
        setSnackbar({ open: true, severity: 'info', message: 'Excel dosyasında veri bulunamadı.' });
        return;
      }

      const validationErrors: ExcelErrorRow[] = [];
      const operations: Array<{
        rowNumber: number;
        stokKodu: string;
        payload: { stokId: string; type: 'PURCHASE'; price: number; effectiveFrom?: string; effectiveTo?: string; note?: string };
      }> = [];
      const apiErrors: ExcelErrorRow[] = [];

      for (let index = 0; index < rawRows.length; index += 1) {
        const row = rawRows[index];
        const normalizedRow = Object.entries(row).reduce<Record<string, unknown>>((acc, [key, value]) => {
          if (typeof key === 'string' && key.trim()) {
            acc[normalizeHeaderKey(key)] = value;
          }
          return acc;
        }, {});

        const rowNumber = index + 2;

        const stokCodeRaw = extractValue(normalizedRow, ['stokkodu', 'stok_kodu', 'stok']);
        const stokKodu = typeof stokCodeRaw === 'string' ? stokCodeRaw.trim() : '';
        if (!stokKodu) {
          validationErrors.push({ rowNumber, message: 'Stok kodu bulunamadı.', category: 'validation' });
          continue;
        }

        const stok = await getStokByCode(stokKodu);
        if (!stok) {
          validationErrors.push({ rowNumber, stokKodu, message: `Stok kodu (${stokKodu}) sistemde bulunamadı.`, category: 'validation' });
          continue;
        }

        const priceRaw = extractValue(normalizedRow, ['price', 'fiyat', 'alisfiyati', 'alisfiyat']);
        const price = parsePriceValue(priceRaw);
        if (price == null || price <= 0) {
          validationErrors.push({ rowNumber, stokKodu, message: 'Geçerli bir fiyat bulunamadı.', category: 'validation' });
          continue;
        }

        const effectiveFromRaw = extractValue(normalizedRow, ['effectivefrom', 'baslangic', 'baslangictarihi', 'gecerlilikbaslangici']);
        const effectiveToRaw = extractValue(normalizedRow, ['effectiveto', 'bitis', 'bitistarihi', 'gecerlilikbitisi']);
        const noteRaw = extractValue(normalizedRow, ['note', 'not', 'aciklama']);

        const effectiveFrom = parseExcelDateValue(effectiveFromRaw) ?? defaultEffectiveFromDate;
        const effectiveTo = parseExcelDateValue(effectiveToRaw) ?? defaultEffectiveToDate;
        const note = toNoteValue(noteRaw);

        const payload: { stokId: string; type: 'PURCHASE'; price: number; effectiveFrom?: string; effectiveTo?: string; note?: string } = {
          stokId: stok.id,
          type: 'PURCHASE',
          price,
        };

        if (effectiveFrom) payload.effectiveFrom = effectiveFrom;
        if (effectiveTo) payload.effectiveTo = effectiveTo;
        if (note) payload.note = note;

        operations.push({ rowNumber, stokKodu, payload });
      }

      if (operations.length === 0) {
        const message =
          validationErrors.length > 0
            ? validationErrors
                .map((error) => `Satır ${error.rowNumber}${error.stokKodu ? ` (${error.stokKodu})` : ''}: ${error.message}`)
                .join(' ')
            : 'Excel dosyasından geçerli satır bulunamadı.';
        setSnackbar({ open: true, severity: 'error', message });
        setExcelErrors([...validationErrors]);
        if (validationErrors.length > 0) {
          setExcelReportOpen(true);
        }
        return;
      }

      const results = await Promise.allSettled(operations.map((operation) => axios.post('/price-cards', operation.payload)));

      const successIndices: number[] = [];

      results.forEach((result, idx) => {
        const { rowNumber, stokKodu } = operations[idx];
        if (result.status === 'fulfilled') {
          successIndices.push(idx);
        } else {
          const responseMessage = (result.reason as any)?.response?.data?.message ?? (result.reason as Error)?.message ?? 'Bilinmeyen hata';
          apiErrors.push({ rowNumber, stokKodu, message: responseMessage, category: 'api' });
        }
      });

      if (successIndices.length > 0) {
        const successfulOperations = successIndices.map((idx) => operations[idx]);
        setDraftPrices((prev) => {
          const next = { ...prev };
          successfulOperations.forEach((operation) => {
            next[operation.payload.stokId] = operation.payload.price.toString();
          });
          return next;
        });
        setStoklar((prev) =>
          prev.map((item) => {
            const match = successfulOperations.find((operation) => operation.payload.stokId === item.id);
            if (match) {
              return { ...item, alisFiyati: match.payload.price };
            }
            return item;
          })
        );
        await fetchStoklar();
      }

      const totalIssues = validationErrors.length + apiErrors.length;
      const summaryParts: string[] = [];
      if (successIndices.length > 0) {
        summaryParts.push(`${successIndices.length} satır başarıyla eklendi.`);
      }
      if (totalIssues > 0) {
        summaryParts.push(`${totalIssues} satır yüklenemedi.`);
      }

      const errorRows = [...validationErrors, ...apiErrors];
      if (errorRows.length > 0) {
        const detailMessages = errorRows
          .slice(0, 3)
          .map((error) => `Satır ${error.rowNumber}${error.stokKodu ? ` (${error.stokKodu})` : ''}: ${error.message}`);
        summaryParts.push(detailMessages.join(' '));
        if (errorRows.length > 3) {
          summaryParts.push(`(${errorRows.length - 3} ek detay var.)`);
        }
      }

      const summaryMessage = summaryParts.join(' ') || 'Excel işlemi tamamlandı.';
      setSnackbar({
        open: true,
        severity: totalIssues > 0 ? (successIndices.length > 0 ? 'warning' : 'error') : 'success',
        message: summaryMessage,
      });

      const allErrors = [...validationErrors, ...apiErrors];
      setExcelErrors(allErrors);
      if (allErrors.length > 0) {
        setExcelReportOpen(true);
      }
    } catch (error) {
      console.error('Excel yükleme hatası', error);
      setSnackbar({ open: true, severity: 'error', message: 'Excel dosyası işlenemedi.' });
    } finally {
      setExcelImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <MainLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="700" sx={{ mb: 0.5 }}>
            Satın Alma Fiyatları
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Ürünlerin satın alma fiyatlarını görüntüleyin ve güncelleyin.
          </Typography>
        </Box>

        <Paper sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            placeholder="Stok kodu veya adına göre ara"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="small"
            sx={{ flex: 1, minWidth: 220 }}
          />
          <Button
            variant="outlined"
            startIcon={<UploadFile />}
            onClick={handleExcelButtonClick}
            disabled={excelImporting}
          >
            {excelImporting ? 'Yükleniyor...' : 'Excel ile Toplu Ekle'}
          </Button>
          <Button variant="text" onClick={downloadExcelTemplate}>
            Şablonu İndir
          </Button>
          <Button
            variant="text"
            disabled={excelErrors.length === 0}
            onClick={() => setExcelReportOpen(true)}
          >
            Hata Raporu
          </Button>
          <Tooltip title="Yenile">
            <span>
              <IconButton onClick={fetchStoklar} disabled={loading}>
                <Refresh />
              </IconButton>
            </span>
          </Tooltip>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={handleExcelUpload} />
        </Paper>
        <Typography variant="caption" color="text.secondary" sx={{ mx: 0.5 }}>
          Excel başlıkları: `stokKodu`, `price`, `effectiveFrom` (opsiyonel), `effectiveTo` (opsiyonel), `note` (opsiyonel). Tarih alanları `YYYY-MM-DD` formatında (`2025-01-01`) ya da boş bırakılabilir.
        </Typography>

        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
              <TableRow>
                <TableCell><strong>Stok Kodu</strong></TableCell>
                <TableCell><strong>Stok Adı</strong></TableCell>
                <TableCell><strong>Marka</strong></TableCell>
                <TableCell align="right"><strong>Güncel Satın Alma Fiyatı</strong></TableCell>
                <TableCell align="right"><strong>Yeni Fiyat</strong></TableCell>
                <TableCell align="center"><strong>İşlem</strong></TableCell>
                <TableCell align="center"><strong>Fiyat Kartları</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableSkeleton rows={5} columns={7} />
              ) : filteredStoklar.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">Kayıt bulunamadı.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredStoklar.map((stok) => {
                  const draft = draftPrices[stok.id] ?? stok.alisFiyati?.toString() ?? '';
                  const hasChanged = Number(draft) !== Number(stok.alisFiyati);
                  return (
                    <TableRow key={stok.id} hover>
                      <TableCell width="18%">
                        <Typography fontWeight={600}>{stok.stokKodu}</Typography>
                      </TableCell>
                      <TableCell width="32%">{stok.stokAdi}</TableCell>
                      <TableCell width="15%">{stok.marka || '-'}</TableCell>
                      <TableCell width="15%" align="right">
                        ₺{Number(stok.alisFiyati ?? 0).toLocaleString('tr-TR', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell width="15%" align="right">
                        <TextField
                          size="small"
                          type="number"
                          inputProps={{ min: 0, step: 0.01 }}
                          value={draft}
                          onChange={(e) => handlePriceChange(stok.id, e.target.value)}
                          sx={{ maxWidth: 160 }}
                        />
                      </TableCell>
                      <TableCell width="10%" align="center">
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<Save fontSize="small" />}
                          disabled={savingId === stok.id || !hasChanged}
                          onClick={() => handleSavePrice(stok)}
                          sx={{
                            minWidth: 100,
                            bgcolor: '#191970',
                            '&:hover': { bgcolor: '#0f0f40' },
                          }}
                        >
                          Güncelle
                        </Button>
                      </TableCell>
                      <TableCell width="10%" align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<ManageHistory fontSize="small" />}
                          onClick={() => handleOpenPriceDialog(stok)}
                        >
                          Fiyat Kartları
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <PurchasePriceDialog
        open={priceDialogOpen}
        stok={selectedStok}
        onClose={handlePriceDialogClose}
        onPriceCreated={(newPrice) => {
          if (!selectedStok) return;
          setDraftPrices((prev) => ({ ...prev, [selectedStok.id]: newPrice.toString() }));
          setStoklar((prev) =>
            prev.map((item) => (item.id === selectedStok.id ? { ...item, alisFiyati: newPrice } : item))
          );
        }}
      />

      <Dialog open={excelReportOpen} onClose={() => setExcelReportOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Excel Yükleme Hata Raporu</DialogTitle>
        <DialogContent dividers>
          {excelErrors.length === 0 ? (
            <Typography color="text.secondary">Son yüklemede hata bulunamadı.</Typography>
          ) : (
            <List dense>
              {excelErrors.map((error, index) => (
                <React.Fragment key={`${error.rowNumber}-${error.stokKodu ?? 'no-code'}-${index}`}>
                  <ListItem alignItems="flex-start" disableGutters>
                    <ListItemText
                      primary={`Satır ${error.rowNumber}${error.stokKodu ? ` • ${error.stokKodu}` : ''}`}
                      secondary={error.message}
                    />
                  </ListItem>
                  {index < excelErrors.length - 1 && <Divider component="li" />}
                </React.Fragment>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={downloadErrorReport} disabled={excelErrors.length === 0} variant="contained">
            Excel'e Aktar
          </Button>
          <Button onClick={() => setExcelReportOpen(false)}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </MainLayout>
  );
}

