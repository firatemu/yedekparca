'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Alert,
  Snackbar,
  CircularProgress,
  Autocomplete,
  Divider,
  Stack,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  ArrowBack,
  AccountBalance,
  CreditCard,
  AttachMoney,
  TrendingUp,
  TrendingDown,
} from '@mui/icons-material';
import MainLayout from '@/components/Layout/MainLayout';
import axios from '@/lib/axios';
import { useParams, useRouter } from 'next/navigation';
import { turkiyeBankalari, kartTipleri } from '@/lib/banks';

interface Kasa {
  id: string;
  kasaKodu: string;
  kasaAdi: string;
  kasaTipi: 'NAKIT' | 'BANKA' | 'FIRMA_KREDI_KARTI' | 'CEK_SENET';
  bakiye: number;
  aktif: boolean;
  bankaHesaplari?: BankaHesabi[];
  firmaKrediKartlari?: FirmaKrediKarti[];
}

interface BankaHesabi {
  id: string;
  hesapKodu: string;
  hesapAdi: string;
  bankaAdi: string;
  subeKodu?: string;
  subeAdi?: string;
  hesapNo?: string;
  iban?: string;
  hesapTipi: 'VADESIZ' | 'POS';
  bakiye: number;
  aktif: boolean;
}

interface FirmaKrediKarti {
  id: string;
  kartKodu: string;
  kartAdi: string;
  bankaAdi: string;
  kartTipi?: string;
  sonDortHane?: string;
  limit?: number;
  bakiye: number;
  aktif: boolean;
}

export default function KasaDetayPage() {
  const params = useParams();
  const router = useRouter();
  const kasaId = params.id as string;

  const [kasa, setKasa] = useState<Kasa | null>(null);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });

  // Banka Hesabı Form
  const [bankaHesapForm, setBankaHesapForm] = useState({
    hesapKodu: '',
    hesapAdi: '',
    bankaAdi: '',
    subeKodu: '',
    subeAdi: '',
    hesapNo: '',
    iban: '',
    hesapTipi: 'VADESIZ' as 'VADESIZ' | 'POS',
    aktif: true,
  });

  // Firma Kredi Kartı Form
  const [firmaKartForm, setFirmaKartForm] = useState({
    kartKodu: '',
    kartAdi: '',
    bankaAdi: '',
    kartTipi: '',
    sonDortHane: '',
    limit: 0,
    aktif: true,
  });

  useEffect(() => {
    fetchKasa();
  }, [kasaId]);

  const fetchKasa = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/kasa/${kasaId}`);
      setKasa(response.data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Kasa yüklenemedi', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({ open: true, message, severity });
  };

  const formatMoney = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(value);
  };

  // ==================== BANKA HESAP YÖNETİMİ ====================
  
  const handleOpenBankaHesapDialog = (hesap?: BankaHesabi) => {
    if (hesap) {
      setEditingItem(hesap);
      setBankaHesapForm({
        hesapKodu: hesap.hesapKodu,
        hesapAdi: hesap.hesapAdi,
        bankaAdi: hesap.bankaAdi,
        subeKodu: hesap.subeKodu || '',
        subeAdi: hesap.subeAdi || '',
        hesapNo: hesap.hesapNo || '',
        iban: hesap.iban || '',
        hesapTipi: hesap.hesapTipi,
        aktif: hesap.aktif,
      });
    } else {
      setEditingItem(null);
      setBankaHesapForm({
        hesapKodu: '',
        hesapAdi: '',
        bankaAdi: '',
        subeKodu: '',
        subeAdi: '',
        hesapNo: '',
        iban: '',
        hesapTipi: 'VADESIZ',
        aktif: true,
      });
    }
    setOpenDialog(true);
  };

  const handleSaveBankaHesap = async () => {
    try {
      const dataToSend = {
        ...bankaHesapForm,
        kasaId: kasaId,
        hesapKodu: bankaHesapForm.hesapKodu.trim() || undefined,
      };

      if (editingItem) {
        await axios.put(`/banka-hesap/${editingItem.id}`, dataToSend);
        showSnackbar('Banka hesabı güncellendi', 'success');
      } else {
        await axios.post('/banka-hesap', dataToSend);
        showSnackbar('Banka hesabı eklendi', 'success');
      }
      setOpenDialog(false);
      fetchKasa();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'İşlem başarısız', 'error');
    }
  };

  const handleDeleteBankaHesap = async () => {
    if (!deleteTarget) return;
    
    try {
      await axios.delete(`/banka-hesap/${deleteTarget.id}`);
      showSnackbar('Banka hesabı silindi', 'success');
      setOpenDeleteDialog(false);
      setDeleteTarget(null);
      fetchKasa();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Silme başarısız', 'error');
    }
  };

  // ==================== FİRMA KREDİ KARTI YÖNETİMİ ====================
  
  const handleOpenFirmaKartDialog = (kart?: FirmaKrediKarti) => {
    if (kart) {
      setEditingItem(kart);
      setFirmaKartForm({
        kartKodu: kart.kartKodu,
        kartAdi: kart.kartAdi,
        bankaAdi: kart.bankaAdi,
        kartTipi: kart.kartTipi || '',
        sonDortHane: kart.sonDortHane || '',
        limit: kart.limit || 0,
        aktif: kart.aktif,
      });
    } else {
      setEditingItem(null);
      setFirmaKartForm({
        kartKodu: '',
        kartAdi: '',
        bankaAdi: '',
        kartTipi: '',
        sonDortHane: '',
        limit: 0,
        aktif: true,
      });
    }
    setOpenDialog(true);
  };

  const handleSaveFirmaKart = async () => {
    try {
      if (editingItem) {
        // Update: kasaId gönderilmez, sadece form verileri gönderilir
        const dataToSend = {
          kartKodu: firmaKartForm.kartKodu.trim() || undefined,
          kartAdi: firmaKartForm.kartAdi,
          bankaAdi: firmaKartForm.bankaAdi,
          kartTipi: firmaKartForm.kartTipi || undefined,
          sonDortHane: firmaKartForm.sonDortHane || undefined,
          limit: firmaKartForm.limit || 0,
          aktif: firmaKartForm.aktif,
        };
        await axios.put(`/firma-kredi-karti/${editingItem.id}`, dataToSend);
        showSnackbar('Firma kredi kartı güncellendi', 'success');
      } else {
        // Create: kasaId gönderilir
        const dataToSend = {
          ...firmaKartForm,
          kasaId: kasaId,
          kartKodu: firmaKartForm.kartKodu.trim() || undefined,
        };
        await axios.post('/firma-kredi-karti', dataToSend);
        showSnackbar('Firma kredi kartı eklendi', 'success');
      }
      setOpenDialog(false);
      fetchKasa();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'İşlem başarısız', 'error');
    }
  };

  const handleDeleteFirmaKart = async () => {
    if (!deleteTarget) return;
    
    try {
      await axios.delete(`/firma-kredi-karti/${deleteTarget.id}`);
      showSnackbar('Firma kredi kartı silindi', 'success');
      setOpenDeleteDialog(false);
      setDeleteTarget(null);
      fetchKasa();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Silme başarısız', 'error');
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress />
        </Box>
      </MainLayout>
    );
  }

  if (!kasa) {
    return (
      <MainLayout>
        <Alert severity="error">Kasa bulunamadı</Alert>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => router.push('/kasa')}
            sx={{ mb: 2 }}
          >
            Kasalara Dön
          </Button>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {kasa.kasaAdi}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {kasa.kasaKodu} - {kasa.kasaTipi}
              </Typography>
            </Box>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  Toplam Bakiye
                </Typography>
                <Typography variant="h4" fontWeight="bold" color={kasa.bakiye >= 0 ? 'success.main' : 'error.main'}>
                  {formatMoney(kasa.bakiye)}
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* NAKİT KASA */}
        {kasa.kasaTipi === 'NAKIT' && (
          <Alert severity="info">
            💵 Nakit kasa için doğrudan tahsilat ve ödeme işlemleri yapılır.
            <br />
            <strong>Tahsilat & Ödeme</strong> menüsünden işlem yapabilirsiniz.
          </Alert>
        )}

        {/* ÇEK/SENET KASASI */}
        {kasa.kasaTipi === 'CEK_SENET' && (
          <Alert severity="info">
            📄 Çek ve Senet kasası için <strong>Bordro (Çek/Senet)</strong> menüsünden işlem yapabilirsiniz.
          </Alert>
        )}

        {/* BANKA KASASI - Banka Hesapları */}
        {kasa.kasaTipi === 'BANKA' && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">
                🏦 Banka Hesapları
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenBankaHesapDialog()}
                sx={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                }}
              >
                Yeni Hesap Ekle
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Tip</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Hesap Kodu</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Hesap Adı</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Banka / Şube</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Hesap No / IBAN</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Bakiye</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>İşlemler</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(!kasa.bankaHesaplari || kasa.bankaHesaplari.length === 0) ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          Henüz banka hesabı eklenmemiş
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    kasa.bankaHesaplari.map((hesap) => (
                      <TableRow key={hesap.id} hover>
                        <TableCell>
                          <Chip
                            label={hesap.hesapTipi}
                            size="small"
                            color={hesap.hesapTipi === 'POS' ? 'warning' : 'info'}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {hesap.hesapKodu}
                          </Typography>
                        </TableCell>
                        <TableCell>{hesap.hesapAdi}</TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2">{hesap.bankaAdi}</Typography>
                            {hesap.subeAdi && (
                              <Typography variant="caption" color="text.secondary">
                                {hesap.subeAdi}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            {hesap.hesapNo && (
                              <Typography variant="body2">{hesap.hesapNo}</Typography>
                            )}
                            {hesap.iban && (
                              <Typography variant="caption" color="text.secondary">
                                {hesap.iban}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="bold" color={hesap.bakiye >= 0 ? 'success.main' : 'error.main'}>
                            {formatMoney(hesap.bakiye)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            color="warning"
                            onClick={() => handleOpenBankaHesapDialog(hesap)}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                              setDeleteTarget(hesap);
                              setOpenDeleteDialog(true);
                            }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        {/* FİRMA KREDİ KARTI KASASI - Kredi Kartları */}
        {kasa.kasaTipi === 'FIRMA_KREDI_KARTI' && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">
                💳 Firma Kredi Kartları
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenFirmaKartDialog()}
                sx={{
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                }}
              >
                Yeni Kart Ekle
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Kart Kodu</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Kart Adı</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Banka / Kart Tipi</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Son 4 Hane</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Limit</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Harcanan</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Kalan</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>İşlemler</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(!kasa.firmaKrediKartlari || kasa.firmaKrediKartlari.length === 0) ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          Henüz kredi kartı eklenmemiş
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    kasa.firmaKrediKartlari.map((kart) => (
                      <TableRow key={kart.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {kart.kartKodu}
                          </Typography>
                        </TableCell>
                        <TableCell>{kart.kartAdi}</TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2">{kart.bankaAdi}</Typography>
                            {kart.kartTipi && (
                              <Typography variant="caption" color="text.secondary">
                                {kart.kartTipi}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          {kart.sonDortHane && (
                            <Chip label={`****${kart.sonDortHane}`} size="small" />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {kart.limit ? formatMoney(kart.limit) : '-'}
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="bold" color="error.main">
                            {formatMoney(kart.bakiye)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="bold" color={kart.limit ? 'success.main' : 'text.secondary'}>
                            {kart.limit ? formatMoney(kart.limit - kart.bakiye) : '-'}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            color="warning"
                            onClick={() => handleOpenFirmaKartDialog(kart)}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                              setDeleteTarget(kart);
                              setOpenDeleteDialog(true);
                            }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        {/* BANKA HESAP DIALOG */}
        <Dialog open={openDialog && kasa.kasaTipi === 'BANKA'} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: '#3b82f6', color: 'white' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccountBalance />
              {editingItem ? 'Banka Hesabı Düzenle' : 'Yeni Banka Hesabı Ekle'}
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Hesap Kodu"
                  value={bankaHesapForm.hesapKodu}
                  onChange={(e) => setBankaHesapForm({ ...bankaHesapForm, hesapKodu: e.target.value })}
                  placeholder="Otomatik"
                  helperText="Boş bırakılırsa otomatik"
                  disabled={!!editingItem}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Hesap Adı *"
                  value={bankaHesapForm.hesapAdi}
                  onChange={(e) => setBankaHesapForm({ ...bankaHesapForm, hesapAdi: e.target.value })}
                  required
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  freeSolo
                  options={turkiyeBankalari}
                  value={bankaHesapForm.bankaAdi}
                  onChange={(e, value) => setBankaHesapForm({ ...bankaHesapForm, bankaAdi: value || '' })}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Banka Adı *"
                      required
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Hesap Tipi</InputLabel>
                  <Select
                    value={bankaHesapForm.hesapTipi}
                    label="Hesap Tipi"
                    onChange={(e: any) => setBankaHesapForm({ ...bankaHesapForm, hesapTipi: e.target.value })}
                    disabled={!!editingItem}
                  >
                    <MenuItem value="VADESIZ">
                      <Box>
                        <Typography variant="body2">💰 Vadesiz Hesap</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Gelen/giden havale işlemleri
                        </Typography>
                      </Box>
                    </MenuItem>
                    <MenuItem value="POS">
                      <Box>
                        <Typography variant="body2">💳 POS Hesabı</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Kredi kartı tahsilatları
                        </Typography>
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Şube Kodu"
                  value={bankaHesapForm.subeKodu}
                  onChange={(e) => setBankaHesapForm({ ...bankaHesapForm, subeKodu: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Şube Adı"
                  value={bankaHesapForm.subeAdi}
                  onChange={(e) => setBankaHesapForm({ ...bankaHesapForm, subeAdi: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Hesap No"
                  value={bankaHesapForm.hesapNo}
                  onChange={(e) => setBankaHesapForm({ ...bankaHesapForm, hesapNo: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="IBAN"
                  value={bankaHesapForm.iban}
                  onChange={(e) => setBankaHesapForm({ ...bankaHesapForm, iban: e.target.value })}
                  placeholder="TR..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>İptal</Button>
            <Button variant="contained" onClick={handleSaveBankaHesap} disabled={!bankaHesapForm.hesapAdi || !bankaHesapForm.bankaAdi}>
              {editingItem ? 'Güncelle' : 'Kaydet'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* FİRMA KREDİ KARTI DIALOG */}
        <Dialog open={openDialog && kasa.kasaTipi === 'FIRMA_KREDI_KARTI'} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: '#ef4444', color: 'white' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CreditCard />
              {editingItem ? 'Firma Kredi Kartı Düzenle' : 'Yeni Firma Kredi Kartı Ekle'}
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Kart Kodu"
                  value={firmaKartForm.kartKodu}
                  onChange={(e) => setFirmaKartForm({ ...firmaKartForm, kartKodu: e.target.value })}
                  placeholder="Otomatik"
                  helperText={editingItem ? "Kart kodu değiştirilemez" : "Boş bırakılırsa otomatik oluşturulur"}
                  disabled={!!editingItem}
                  sx={{ mt: 1 }}
                  InputLabelProps={{
                    shrink: true,
                    sx: {
                      fontSize: '1rem',
                      fontWeight: 500,
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      overflow: 'visible',
                      textOverflow: 'clip',
                      maxWidth: '100%',
                      '&.Mui-focused': {
                        color: 'primary.main',
                      },
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Kart Adı"
                  value={firmaKartForm.kartAdi}
                  onChange={(e) => setFirmaKartForm({ ...firmaKartForm, kartAdi: e.target.value })}
                  placeholder="Örn: Ziraat Visa - Ahmet Bey"
                  required
                  sx={{ mt: 1 }}
                  InputLabelProps={{
                    shrink: true,
                    sx: {
                      fontSize: '1rem',
                      fontWeight: 500,
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      overflow: 'visible',
                      textOverflow: 'clip',
                      maxWidth: '100%',
                      '&.Mui-focused': {
                        color: 'primary.main',
                      },
                      '&.Mui-error': {
                        color: 'error.main',
                      },
                    },
                  }}
                  error={!firmaKartForm.kartAdi}
                  helperText={!firmaKartForm.kartAdi ? "Kart adı zorunludur" : ""}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  freeSolo
                  options={turkiyeBankalari}
                  value={firmaKartForm.bankaAdi}
                  onChange={(e, value) => setFirmaKartForm({ ...firmaKartForm, bankaAdi: value || '' })}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Banka Adı"
                      required
                      InputLabelProps={{
                        shrink: true,
                        sx: {
                          fontSize: '1rem',
                          fontWeight: 500,
                          color: 'text.primary',
                          whiteSpace: 'nowrap',
                          overflow: 'visible',
                          textOverflow: 'clip',
                          maxWidth: '100%',
                          '&.Mui-focused': {
                            color: 'primary.main',
                          },
                          '&.Mui-error': {
                            color: 'error.main',
                          },
                        },
                      }}
                      error={!firmaKartForm.bankaAdi}
                      helperText={!firmaKartForm.bankaAdi ? "Banka adı zorunludur" : ""}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  freeSolo
                  options={kartTipleri}
                  value={firmaKartForm.kartTipi}
                  onChange={(e, value) => setFirmaKartForm({ ...firmaKartForm, kartTipi: value || '' })}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Kart Tipi"
                      placeholder="Visa, MasterCard vb."
                      InputLabelProps={{
                        shrink: true,
                        sx: {
                          fontSize: '1rem',
                          fontWeight: 500,
                          color: 'text.primary',
                          whiteSpace: 'nowrap',
                          overflow: 'visible',
                          textOverflow: 'clip',
                          maxWidth: '100%',
                          '&.Mui-focused': {
                            color: 'primary.main',
                          },
                        },
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Son 4 Hane"
                  value={firmaKartForm.sonDortHane}
                  onChange={(e) => setFirmaKartForm({ ...firmaKartForm, sonDortHane: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  inputProps={{ maxLength: 4 }}
                  placeholder="1234"
                  InputLabelProps={{
                    shrink: true,
                    sx: {
                      fontSize: '1rem',
                      fontWeight: 500,
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      overflow: 'visible',
                      textOverflow: 'clip',
                      maxWidth: '100%',
                      '&.Mui-focused': {
                        color: 'primary.main',
                      },
                    },
                  }}
                  helperText="Kart numarasının son 4 hanesi"
                />
              </Grid>

              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Kart Limiti"
                  value={firmaKartForm.limit}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFirmaKartForm({ ...firmaKartForm, limit: value === '' ? 0 : Math.max(0, parseFloat(value) || 0) });
                  }}
                  InputLabelProps={{
                    shrink: true,
                    sx: {
                      fontSize: '1rem',
                      fontWeight: 500,
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      overflow: 'visible',
                      textOverflow: 'clip',
                      maxWidth: '100%',
                      '&.Mui-focused': {
                        color: 'primary.main',
                      },
                    },
                  }}
                  InputProps={{
                    inputProps: {
                      min: 0,
                      step: 0.01,
                    },
                  }}
                  helperText={firmaKartForm.limit === 0 ? "0 = Limitsiz (limitsiz harcama)" : "Kartın maksimum harcama limiti"}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>İptal</Button>
            <Button variant="contained" onClick={handleSaveFirmaKart} disabled={!firmaKartForm.kartAdi || !firmaKartForm.bankaAdi}>
              {editingItem ? 'Güncelle' : 'Kaydet'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* SİLME ONAY DIALOG */}
        <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
          <DialogTitle>Silme Onayı</DialogTitle>
          <DialogContent>
            <Alert severity="warning">
              <Typography>
                <strong>{deleteTarget?.hesapAdi || deleteTarget?.kartAdi}</strong> kaydını silmek istediğinizden emin misiniz?
              </Typography>
            </Alert>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDeleteDialog(false)}>İptal</Button>
            <Button 
              onClick={kasa.kasaTipi === 'BANKA' ? handleDeleteBankaHesap : handleDeleteFirmaKart} 
              color="error" 
              variant="contained"
            >
              Sil
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert severity={snackbar.severity} variant="filled">
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </MainLayout>
  );
}
