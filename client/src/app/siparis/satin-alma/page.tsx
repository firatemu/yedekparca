'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  TextField,
  InputAdornment,
  IconButton,
  Snackbar,
  Alert,
  CircularProgress,
  Menu,
  MenuItem,
} from '@mui/material';
import { Add, Search, Edit, Delete, MoreVert, Receipt, Print as PrintIcon, Visibility } from '@mui/icons-material';
import MainLayout from '@/components/Layout/MainLayout';
import axios from '@/lib/axios';
import { useRouter } from 'next/navigation';

interface Cari {
  id: string;
  cariKodu: string;
  unvan: string;
  tip: string;
}

interface SatinAlmaSiparisi {
  id: string;
  siparisNo: string;
  tarih: string;
  vade: string | null;
  cari: Cari;
  toplamTutar: number;
  kdvTutar: number;
  genelToplam: number;
  durum: 'BEKLEMEDE' | 'SIPARIS_VERILDI' | 'FATURALANDI' | 'IPTAL';
  iskonto?: number;
  aciklama?: string;
  faturaNo?: string | null;
}

const durumRenkleri: Record<string, 'default' | 'warning' | 'info' | 'success' | 'error'> = {
  BEKLEMEDE: 'default',
  SIPARIS_VERILDI: 'warning',
  FATURALANDI: 'success',
  IPTAL: 'error',
};

const durumMetinleri: Record<string, string> = {
  BEKLEMEDE: 'Beklemede',
  SIPARIS_VERILDI: 'Sipariş Verildi',
  FATURALANDI: 'Faturalandı',
  IPTAL: 'İptal',
};

export default function SatinAlmaSiparisleriPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [siparisler, setSiparisler] = useState<SatinAlmaSiparisi[]>([]);
  const [loading, setLoading] = useState(false);
  const [durumFilter, setDurumFilter] = useState<'ALL' | 'BEKLEMEDE' | 'SIPARIS_VERILDI' | 'FATURALANDI' | 'IPTAL'>('ALL');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSiparis, setSelectedSiparis] = useState<SatinAlmaSiparisi | null>(null);

  useEffect(() => {
    fetchSiparisler();
  }, [searchTerm]);

  const fetchSiparisler = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/satin-alma-siparisi', {
        params: {
          search: searchTerm,
        },
      });
      console.log('Satın Alma Sipariş API yanıtı:', response.data);
      setSiparisler(response.data.data || []);
    } catch (error: any) {
      console.error('Satın alma sipariş yükleme hatası:', error);
      showSnackbar(error.response?.data?.message || 'Siparişler yüklenirken hata oluştu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, siparis: SatinAlmaSiparisi) => {
    setAnchorEl(event.currentTarget);
    setSelectedSiparis(siparis);
  };

  const handleMenuClose = (event?: {}, reason?: string) => {
    if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
      return;
    }
    setAnchorEl(null);
  };

  const handleDurumChange = async (yeniDurum: string) => {
    if (!selectedSiparis) return;
    
    try {
      await axios.put(`/satin-alma-siparisi/${selectedSiparis.id}/durum`, { durum: yeniDurum });
      showSnackbar(`Sipariş durumu "${durumMetinleri[yeniDurum]}" olarak güncellendi`, 'success');
      fetchSiparisler();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Durum değiştirilirken hata oluştu', 'error');
    } finally {
      handleMenuClose();
    }
  };

  const handlePrint = (siparis: SatinAlmaSiparisi) => {
    router.push(`/siparis/satin-alma/print/${siparis.id}`);
  };

  const handleDelete = async () => {
    if (!selectedSiparis) return;
    
    if (!confirm('Bu siparişi silmek istediğinizden emin misiniz?')) {
      handleMenuClose();
      return;
    }
    
    try {
      await axios.delete(`/satin-alma-siparisi/${selectedSiparis.id}`);
      showSnackbar('Sipariş başarıyla silindi', 'success');
      fetchSiparisler();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Sipariş silinirken hata oluştu', 'error');
    } finally {
      handleMenuClose();
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            Satın Alma Siparişleri
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => router.push('/siparis/satin-alma/yeni')}
            sx={{
              background: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
            }}
          >
            Yeni Sipariş
          </Button>
        </Box>

        <Paper sx={{ p: 2, mb: 2 }}>
          <TextField
            fullWidth
            placeholder="Sipariş No, Cari Unvan veya Cari Kodu ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ display: 'flex', gap: 1.5, mt: 2, flexWrap: 'wrap' }}>
            <Chip
              label="Tümü"
              color={durumFilter === 'ALL' ? 'primary' : 'default'}
              onClick={() => setDurumFilter('ALL')}
              size="small"
            />
            <Chip label="Beklemede" color={durumFilter === 'BEKLEMEDE' ? 'primary' : 'default'} onClick={() => setDurumFilter('BEKLEMEDE')} size="small" />
            <Chip label="Sipariş Verildi" color={durumFilter === 'SIPARIS_VERILDI' ? 'primary' : 'default'} onClick={() => setDurumFilter('SIPARIS_VERILDI')} size="small" />
            <Chip label="Faturalandı" color={durumFilter === 'FATURALANDI' ? 'primary' : 'default'} onClick={() => setDurumFilter('FATURALANDI')} size="small" />
            <Chip label="İptal" color={durumFilter === 'IPTAL' ? 'primary' : 'default'} onClick={() => setDurumFilter('IPTAL')} size="small" />
          </Box>
        </Paper>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Sipariş No</TableCell>
                  <TableCell>Tarih</TableCell>
                  <TableCell>Tedarikçi</TableCell>
                  <TableCell align="right">Tutar</TableCell>
                  <TableCell align="right">KDV</TableCell>
                  <TableCell align="right">Genel Toplam</TableCell>
                  <TableCell>Durum</TableCell>
                  <TableCell>Fatura No</TableCell>
                  <TableCell align="center">İşlemler</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {siparisler.filter(s => durumFilter === 'ALL' ? true : s.durum === durumFilter).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center">
                      Sipariş bulunamadı
                    </TableCell>
                  </TableRow>
                ) : (
                  siparisler
                    .filter(s => durumFilter === 'ALL' ? true : s.durum === durumFilter)
                    .map((siparis) => (
                    <TableRow key={siparis.id} hover>
                      <TableCell>{siparis.siparisNo}</TableCell>
                      <TableCell>{formatDate(siparis.tarih)}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{siparis.cari.unvan}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {siparis.cari.cariKodu}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{formatCurrency(siparis.toplamTutar)}</TableCell>
                      <TableCell align="right">{formatCurrency(siparis.kdvTutar)}</TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="bold">
                          {formatCurrency(siparis.genelToplam)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={durumMetinleri[siparis.durum]}
                          color={durumRenkleri[siparis.durum]}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {siparis.faturaNo ? (
                          <Typography variant="caption">{siparis.faturaNo}</Typography>
                        ) : (
                          <Typography variant="caption" color="text.secondary">-</Typography>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => router.push(`/siparis/satin-alma/detay/${siparis.id}`)}
                          color="primary"
                        >
                          <Visibility />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => router.push(`/siparis/satin-alma/duzenle/${siparis.id}`)}
                          disabled={siparis.durum === 'FATURALANDI' || siparis.durum === 'IPTAL'}
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handlePrint(siparis)}
                          color="primary"
                        >
                          <PrintIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, siparis)}
                        >
                          <MoreVert />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          disableAutoFocusItem
          MenuListProps={{
            'aria-labelledby': 'basic-button',
          }}
        >
          {selectedSiparis && selectedSiparis.durum !== 'FATURALANDI' && selectedSiparis.durum !== 'IPTAL' && (
            [
              selectedSiparis.durum === 'BEKLEMEDE' && (
                <MenuItem 
                  key="siparis_verildi" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDurumChange('SIPARIS_VERILDI');
                  }}
                >
                  Sipariş Verildi Olarak İşaretle
                </MenuItem>
              ),
              selectedSiparis.durum === 'SIPARIS_VERILDI' && (
                <MenuItem 
                  key="faturalandir" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMenuClose();
                    router.push(`/fatura/satin-alma/yeni?siparisId=${selectedSiparis.id}`);
                  }}
                >
                  <Receipt sx={{ mr: 1 }} fontSize="small" />
                  Faturalandır
                </MenuItem>
              ),
              <MenuItem 
                key="iptal" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleDurumChange('IPTAL');
                }}
              >
                İptal Et
              </MenuItem>
            ].filter(Boolean)
          )}
          <MenuItem 
            onClick={(e) => {
              e.stopPropagation();
              handleMenuClose();
              if (selectedSiparis) handlePrint(selectedSiparis);
            }}
          >
            <PrintIcon sx={{ mr: 1 }} fontSize="small" />
            Yazdır
          </MenuItem>
          <MenuItem 
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
          >
            <Delete sx={{ mr: 1 }} fontSize="small" />
            Sil
          </MenuItem>
        </Menu>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </MainLayout>
  );
}

