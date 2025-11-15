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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Autocomplete,
} from '@mui/material';
import { Add, Search, Visibility, Edit, Delete, Close, Cancel, Print, Undo, Assignment } from '@mui/icons-material';
import MainLayout from '@/components/Layout/MainLayout';
import axios from '@/lib/axios';
import { useRouter } from 'next/navigation';

interface Cari {
  id: string;
  cariKodu: string;
  unvan: string;
  tip: string;
}

interface Stok {
  id: string;
  stokKodu: string;
  stokAdi: string;
  satisFiyati: number;
  kdvOrani: number;
}

interface FaturaKalemi {
  stokId: string;
  stok?: Stok;
  miktar: number;
  birimFiyat: number;
  kdvOrani: number;
  tutar?: number;
  kdvTutar?: number;
}

interface Fatura {
  id: string;
  faturaNo: string;
  faturaTipi: 'SATIS' | 'ALIS';
  tarih: string;
  vade: string | null;
  cari: Cari;
  toplamTutar: number;
  kdvTutar: number;
  genelToplam: number;
  durum: 'ACIK' | 'ONAYLANDI' | 'KISMEN_ODENDI' | 'KAPALI' | 'IPTAL';
  iskonto?: number;
  aciklama?: string;
  kalemler?: FaturaKalemi[];
  odenenTutar?: number;    // FIFO: Ödenen tutar
  odenecekTutar?: number;  // FIFO: Kalan tutar
  createdByUser?: {
    fullName?: string;
    username?: string;
  };
  createdAt?: string;
  updatedByUser?: {
    fullName?: string;
    username?: string;
  };
  updatedAt?: string;
  logs?: Array<{
    createdAt: string;
    message: string;
  }>;
}

export default function SatisFaturalariPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [faturalar, setFaturalar] = useState<Fatura[]>([]);
  const [cariler, setCariler] = useState<Cari[]>([]);
  const [stoklar, setStoklar] = useState<Stok[]>([]);
  const [loading, setLoading] = useState(false);

  // Dialog states
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openIptal, setOpenIptal] = useState(false);
  const [selectedFatura, setSelectedFatura] = useState<Fatura | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    faturaNo: '',
    faturaTipi: 'SATIS' as 'SATIS' | 'ALIS',
    cariId: '',
    tarih: new Date().toISOString().split('T')[0],
    vade: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    iskonto: 0,
    aciklama: '',
    kalemler: [] as FaturaKalemi[],
  });

  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' });

  useEffect(() => {
    fetchFaturalar();
    fetchCariler();
    fetchStoklar();
  }, []);

  const fetchFaturalar = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/fatura', {
        params: {
          faturaTipi: 'SATIS',
          search: searchTerm,
        },
      });
      setFaturalar(response.data.data || []);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Faturalar yüklenirken hata oluştu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCariler = async () => {
    try {
      const response = await axios.get('/cari', {
        params: { limit: 1000 },
      });
      setCariler(response.data.data || []);
    } catch (error) {
      console.error('Cariler yüklenirken hata:', error);
    }
  };

  const fetchStoklar = async () => {
    try {
      const response = await axios.get('/stok', {
        params: { limit: 1000 },
      });
      setStoklar(response.data.data || []);
    } catch (error) {
      console.error('Stoklar yüklenirken hata:', error);
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const resetForm = () => {
    setFormData({
      faturaNo: '',
      faturaTipi: 'SATIS',
      cariId: '',
      tarih: new Date().toISOString().split('T')[0],
      vade: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      iskonto: 0,
      aciklama: '',
      kalemler: [],
    });
  };

  const handleAddKalem = () => {
    setFormData(prev => ({
      ...prev,
      kalemler: [...prev.kalemler, { stokId: '', miktar: 1, birimFiyat: 0, kdvOrani: 20 }],
    }));
  };

  const handleRemoveKalem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      kalemler: prev.kalemler.filter((_, i) => i !== index),
    }));
  };

  const handleKalemChange = (index: number, field: keyof FaturaKalemi, value: any) => {
    setFormData(prev => {
      const newKalemler = [...prev.kalemler];
      newKalemler[index] = { ...newKalemler[index], [field]: value };

      // Stok seçildiğinde fiyat ve KDV oranını otomatik doldur
      if (field === 'stokId') {
        const stok = stoklar.find(s => s.id === value);
        if (stok) {
          newKalemler[index].birimFiyat = stok.satisFiyati;
          newKalemler[index].kdvOrani = stok.kdvOrani;
        }
      }

      return { ...prev, kalemler: newKalemler };
    });
  };

  const calculateTotal = () => {
    let toplamTutar = 0;
    let kdvTutar = 0;

    formData.kalemler.forEach(kalem => {
      const tutar = kalem.miktar * kalem.birimFiyat;
      const kalemKdv = (tutar * kalem.kdvOrani) / 100;
      toplamTutar += tutar;
      kdvTutar += kalemKdv;
    });

    toplamTutar -= formData.iskonto || 0;
    const genelToplam = toplamTutar + kdvTutar;

    return { toplamTutar, kdvTutar, genelToplam };
  };

  const handleSave = async () => {
    try {
      if (!formData.cariId) {
        showSnackbar('Cari seçimi zorunludur', 'error');
        return;
      }

      if (formData.kalemler.length === 0) {
        showSnackbar('En az bir kalem eklemelisiniz', 'error');
        return;
      }

      if (selectedFatura) {
        await axios.put(`/fatura/${selectedFatura.id}`, formData);
        showSnackbar('Fatura başarıyla güncellendi', 'success');
        setOpenEdit(false);
      } else {
        await axios.post('/fatura', formData);
        showSnackbar('Fatura başarıyla oluşturuldu', 'success');
        setOpenAdd(false);
      }

      fetchFaturalar();
      resetForm();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'İşlem sırasında hata oluştu', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedFatura) {
        await axios.delete(`/fatura/${selectedFatura.id}`);
        showSnackbar('Fatura başarıyla silindi', 'success');
        setOpenDelete(false);
        fetchFaturalar();
      }
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Silme işlemi başarısız', 'error');
    }
  };

  const openAddDialog = () => {
    resetForm();
    // Otomatik fatura numarası oluştur
    const lastFatura = faturalar[0];
    const lastNo = lastFatura ? parseInt(lastFatura.faturaNo.split('-')[2]) : 0;
    const newNo = (lastNo + 1).toString().padStart(3, '0');
    setFormData(prev => ({
      ...prev,
      faturaNo: `SF-${new Date().getFullYear()}-${newNo}`,
    }));
    setOpenAdd(true);
  };

  const openEditDialog = async (fatura: Fatura) => {
    try {
      const response = await axios.get(`/fatura/${fatura.id}`);
      const fullFatura = response.data;

      setFormData({
        faturaNo: fullFatura.faturaNo,
        faturaTipi: fullFatura.faturaTipi,
        cariId: fullFatura.cariId,
        tarih: new Date(fullFatura.tarih).toISOString().split('T')[0],
        vade: fullFatura.vade ? new Date(fullFatura.vade).toISOString().split('T')[0] : '',
        iskonto: fullFatura.iskonto || 0,
        aciklama: fullFatura.aciklama || '',
        kalemler: fullFatura.kalemler.map((k: any) => ({
          stokId: k.stokId,
          miktar: k.miktar,
          birimFiyat: k.birimFiyat,
          kdvOrani: k.kdvOrani,
        })),
      });

      setSelectedFatura(fatura);
      setOpenEdit(true);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Fatura yüklenirken hata oluştu', 'error');
    }
  };

  const openViewDialog = async (fatura: Fatura) => {
    try {
      const response = await axios.get(`/fatura/${fatura.id}`);
      setSelectedFatura(response.data);
      setOpenView(true);
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Fatura yüklenirken hata oluştu', 'error');
    }
  };

  const openDeleteDialog = (fatura: Fatura) => {
    setSelectedFatura(fatura);
    setOpenDelete(true);
  };

  const openIptalDialog = (fatura: Fatura) => {
    setSelectedFatura(fatura);
    setOpenIptal(true);
  };

  const handleIptal = async () => {
    try {
      if (selectedFatura) {
        await axios.put(`/fatura/${selectedFatura.id}/iptal`);
        showSnackbar('Fatura başarıyla iptal edildi. Stoklar ve cari bakiye güncellendi.', 'success');
        setOpenIptal(false);
        fetchFaturalar();
      }
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'İptal işlemi başarısız', 'error');
    }
  };

  const handleDurumChange = async (faturaId: string, yeniDurum: string) => {
    try {
      await axios.put(`/fatura/${faturaId}/durum`, { durum: yeniDurum });

      let mesaj = 'Fatura durumu güncellendi';
      if (yeniDurum === 'ONAYLANDI') {
        mesaj = 'Fatura onaylandı. Stoklar düşüldü ve cari bakiye güncellendi.';
      } else if (yeniDurum === 'IPTAL') {
        mesaj = 'Fatura iptal edildi. Stoklar geri eklendi ve cari bakiye düzeltildi.';
      } else if (yeniDurum === 'ACIK') {
        mesaj = 'Fatura beklemeye alındı. Stok ve cari işlemleri geri alındı.';
      }

      showSnackbar(mesaj, 'success');
      fetchFaturalar();
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Durum değiştirme başarısız', 'error');
      fetchFaturalar(); // Hata durumunda da listeyi yenile (eski duruma dön)
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const getStatusColor = (status: string): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    switch (status) {
      case 'KAPALI':
        return 'success'; // Yeşil - Tamamen ödendi
      case 'ONAYLANDI':
        return 'info'; // Mavi - Onaylandı
      case 'ACIK':
        return 'warning'; // Turuncu - Beklemede
      case 'KISMEN_ODENDI':
        return 'primary'; // Mavi - Kısmen ödendi
      case 'IPTAL':
        return 'error'; // Kırmızı - İptal
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'KAPALI':
        return 'Ödendi';
      case 'ONAYLANDI':
        return 'Onaylandı';
      case 'ACIK':
        return 'Beklemede';
      case 'KISMEN_ODENDI':
        return 'Kısmen Ödendi';
      case 'IPTAL':
        return 'İptal Edildi';
      default:
        return status;
    }
  };

  const renderFormDialog = () => {
    const { toplamTutar, kdvTutar, genelToplam } = calculateTotal();

    return (
      <Dialog
        open={openAdd || openEdit}
        onClose={() => { setOpenAdd(false); setOpenEdit(false); }}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 'bold' }}>
          {openAdd ? 'Yeni Satış Faturası' : 'Satış Faturası Düzenle'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                sx={{ flex: 1 }}
                label="Fatura No"
                value={formData.faturaNo}
                onChange={(e) => setFormData(prev => ({ ...prev, faturaNo: e.target.value }))}
                required
              />
              <TextField
                sx={{ flex: 1 }}
                type="date"
                label="Tarih"
                value={formData.tarih}
                onChange={(e) => setFormData(prev => ({ ...prev, tarih: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                required
              />
              <TextField
                sx={{ flex: 1 }}
                type="date"
                label="Vade"
                value={formData.vade}
                onChange={(e) => setFormData(prev => ({ ...prev, vade: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
            </Box>
            <Box>
              <FormControl fullWidth required>
                <InputLabel>Cari</InputLabel>
                <Select
                  value={formData.cariId}
                  onChange={(e) => setFormData(prev => ({ ...prev, cariId: e.target.value }))}
                  label="Cari"
                >
                  {cariler.map((cari) => (
                    <MenuItem key={cari.id} value={cari.id}>
                      {cari.cariKodu} - {cari.unvan}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Kalemler */}
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Fatura Kalemleri</Typography>
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleAddKalem}
                  sx={{
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                  }}
                >
                  Kalem Ekle
                </Button>
              </Box>

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell width="35%">Stok</TableCell>
                      <TableCell width="15%">Miktar</TableCell>
                      <TableCell width="20%">Birim Fiyat</TableCell>
                      <TableCell width="15%">KDV %</TableCell>
                      <TableCell width="10%">İşlem</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {formData.kalemler.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          Kalem eklenmedi
                        </TableCell>
                      </TableRow>
                    ) : (
                      formData.kalemler.map((kalem, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <FormControl fullWidth size="small">
                              <Select
                                value={kalem.stokId}
                                onChange={(e) => handleKalemChange(index, 'stokId', e.target.value)}
                              >
                                {stoklar.map((stok) => (
                                  <MenuItem key={stok.id} value={stok.id}>
                                    {stok.stokKodu} - {stok.stokAdi}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell>
                            <TextField
                              fullWidth
                              type="number"
                              size="small"
                              value={kalem.miktar}
                              onChange={(e) => handleKalemChange(index, 'miktar', parseFloat(e.target.value))}
                              inputProps={{ min: 1 }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              fullWidth
                              type="number"
                              size="small"
                              value={kalem.birimFiyat}
                              onChange={(e) => handleKalemChange(index, 'birimFiyat', parseFloat(e.target.value))}
                              inputProps={{ min: 0, step: 0.01 }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              fullWidth
                              type="number"
                              size="small"
                              value={kalem.kdvOrani}
                              onChange={(e) => handleKalemChange(index, 'kdvOrani', parseInt(e.target.value))}
                              inputProps={{ min: 0, max: 100 }}
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRemoveKalem(index)}
                            >
                              <Delete />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                sx={{ flex: 1 }}
                type="number"
                label="İskonto"
                value={formData.iskonto}
                onChange={(e) => setFormData(prev => ({ ...prev, iskonto: parseFloat(e.target.value) || 0 }))}
                inputProps={{ min: 0, step: 0.01 }}
              />
              <TextField
                sx={{ flex: 1 }}
                multiline
                rows={1}
                label="Açıklama"
                value={formData.aciklama}
                onChange={(e) => setFormData(prev => ({ ...prev, aciklama: e.target.value }))}
              />
            </Box>

            {/* Toplam */}
            <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f9fafb' }}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Ara Toplam:</Typography>
                  <Typography variant="h6" fontWeight="bold">{formatCurrency(toplamTutar)}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">KDV Toplamı:</Typography>
                  <Typography variant="h6" fontWeight="bold">{formatCurrency(kdvTutar)}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">Genel Toplam:</Typography>
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                      color: '#8b5cf6',
                    }}
                  >
                    {formatCurrency(genelToplam)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setOpenAdd(false); setOpenEdit(false); }}>
            İptal
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
            }}
          >
            {openAdd ? 'Oluştur' : 'Güncelle'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  return (
    <MainLayout>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" sx={{
            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Satış Faturaları
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Satış faturalarını yönetin
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => router.push('/fatura/satis/yeni')}
          sx={{
            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
            boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)',
            '&:hover': {
              background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
              boxShadow: '0 6px 16px rgba(139, 92, 246, 0.6)',
            }
          }}
        >
          Yeni Satış Faturası
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Fatura No veya Cari Ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && fetchFaturalar()}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          <Button
            variant="contained"
            onClick={fetchFaturalar}
            sx={{ minWidth: 100 }}
          >
            Ara
          </Button>
        </Box>
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8f9fa' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Fatura No</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Tarih</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Cari</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Vade</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Tutar</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Onay Durumu</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                  <CircularProgress />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    Yükleniyor...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : faturalar.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                  <Typography variant="body1" color="text.secondary">
                    Fatura bulunamadı
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Yeni fatura eklemek için yukarıdaki butonu kullanın
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              faturalar.map((fatura) => (
                <TableRow
                  key={fatura.id}
                  hover
                  sx={{ '&:hover': { bgcolor: '#f9f9f9' } }}
                >
                  <TableCell>
                    <Typography variant="body2" fontWeight="600" color="#8b5cf6">
                      {fatura.faturaNo}
                    </Typography>
                  </TableCell>
                  <TableCell>{formatDate(fatura.tarih)}</TableCell>
                  <TableCell>{fatura.cari.unvan}</TableCell>
                  <TableCell>{fatura.vade ? formatDate(fatura.vade) : '-'}</TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight="600">
                      {formatCurrency(fatura.genelToplam)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(fatura.durum)}
                      color={getStatusColor(fatura.durum)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => openViewDialog(fatura)}
                      sx={{
                        color: '#3b82f6',
                        '&:hover': { bgcolor: '#eff6ff' }
                      }}
                      title="Görüntüle"
                    >
                      <Visibility fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => router.push(`/fatura/satis/duzenle/${fatura.id}`)}
                      sx={{
                        color: '#f59e0b',
                        '&:hover': { bgcolor: '#fffbeb' }
                      }}
                      title="Düzenle"
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => router.push(`/fatura/satis/print/${fatura.id}`)}
                      sx={{
                        color: '#10b981',
                        '&:hover': { bgcolor: '#ecfdf5' }
                      }}
                      title="Yazdır"
                    >
                      <Print fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => router.push(`/fatura/satis/malzeme-hazirlama/${fatura.id}`)}
                      sx={{
                        color: '#8b5cf6',
                        '&:hover': { bgcolor: '#f5f3ff' }
                      }}
                      title="Malzeme Hazırlama Fişi"
                    >
                      <Assignment fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => router.push(`/fatura/iade/satis/yeni?originalId=${fatura.id}`)}
                      sx={{
                        color: '#ef4444',
                        '&:hover': { bgcolor: '#fef2f2' }
                      }}
                      title="İade Oluştur"
                    >
                      <Undo fontSize="small" />
                    </IconButton>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <Select
                        value={fatura.durum}
                        onChange={(e) => handleDurumChange(fatura.id, e.target.value)}
                        size="small"
                        sx={{
                          fontSize: '0.75rem',
                          '& .MuiSelect-select': {
                            py: 0.5,
                          }
                        }}
                      >
                        <MenuItem value="ACIK">Beklemede</MenuItem>
                        <MenuItem value="ONAYLANDI">Onaylandı</MenuItem>
                        <MenuItem value="IPTAL">İptal</MenuItem>
                      </Select>
                    </FormControl>
                    <IconButton
                      size="small"
                      onClick={() => openDeleteDialog(fatura)}
                      sx={{
                        color: '#ef4444',
                        '&:hover': { bgcolor: '#fef2f2' }
                      }}
                      title="Sil"
                      disabled={fatura.durum === 'ONAYLANDI' || fatura.durum === 'IPTAL'}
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

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Toplam {faturalar.length} kayıt gösteriliyor
        </Typography>
      </Box>

      {/* Form Dialog */}
      {renderFormDialog()}

      {/* View Dialog */}
      <Dialog
        open={openView}
        onClose={() => setOpenView(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 'bold' }}>
          Fatura Detayı
        </DialogTitle>
        <DialogContent>
          {selectedFatura && (
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">Fatura No:</Typography>
                  <Typography variant="body1" fontWeight="bold">{selectedFatura.faturaNo}</Typography>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">Tarih:</Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {formatDate(selectedFatura.tarih)}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Cari:</Typography>
                <Typography variant="body1" fontWeight="bold">
                  {selectedFatura.cari.unvan}
                </Typography>
              </Box>

              {selectedFatura.kalemler && selectedFatura.kalemler.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Kalemler:</Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Stok</TableCell>
                          <TableCell>Miktar</TableCell>
                          <TableCell>Birim Fiyat</TableCell>
                          <TableCell>KDV %</TableCell>
                          <TableCell align="right">Tutar</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedFatura.kalemler.map((kalem, index) => (
                          <TableRow key={index}>
                            <TableCell>{kalem.stok?.stokAdi || '-'}</TableCell>
                            <TableCell>{kalem.miktar}</TableCell>
                            <TableCell>{formatCurrency(kalem.birimFiyat)}</TableCell>
                            <TableCell>%{kalem.kdvOrani}</TableCell>
                            <TableCell align="right">
                              {formatCurrency((kalem.tutar || 0) + (kalem.kdvTutar || 0))}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}

              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f9fafb', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold" sx={{ color: '#8b5cf6' }}>
                  Genel Toplam: {formatCurrency(selectedFatura.genelToplam)}
                </Typography>
              </Paper>

              {/* Audit Bilgileri */}
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f0f9ff' }}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#0369a1' }}>
                  📋 Denetim Bilgileri
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Oluşturan:
                      </Typography>
                      <Typography variant="body2" fontWeight="500">
                        {selectedFatura.createdByUser?.fullName || 'Sistem'}
                        <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                          ({selectedFatura.createdByUser?.username || '-'})
                        </Typography>
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Oluşturma Tarihi:
                      </Typography>
                      <Typography variant="body2" fontWeight="500">
                        {selectedFatura.createdAt
                          ? new Date(selectedFatura.createdAt).toLocaleString('tr-TR')
                          : '-'}
                      </Typography>
                    </Box>
                  </Box>

                  {selectedFatura.updatedByUser && (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Son Güncelleyen:
                        </Typography>
                        <Typography variant="body2" fontWeight="500">
                          {selectedFatura.updatedByUser.fullName}
                          <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                            ({selectedFatura.updatedByUser.username})
                          </Typography>
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Son Güncelleme:
                        </Typography>
                        <Typography variant="body2" fontWeight="500">
                        {selectedFatura.updatedAt
                          ? new Date(selectedFatura.updatedAt).toLocaleString('tr-TR')
                          : '-'}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {selectedFatura.logs && selectedFatura.logs.length > 0 && (
                    <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid #e0e0e0' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                        Son İşlemler:
                      </Typography>
                      {selectedFatura.logs.slice(0, 3).map((log: any, index: number) => (
                        <Typography key={index} variant="caption" sx={{ display: 'block', fontSize: '0.7rem' }}>
                          • {new Date(log.createdAt).toLocaleString('tr-TR', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                          })} - {log.actionType}
                          {log.user && ` (${log.user.fullName})`}
                        </Typography>
                      ))}
                    </Box>
                  )}
                </Box>
              </Paper>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenView(false)}>Kapat</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Fatura Sil</DialogTitle>
        <DialogContent>
          <Typography>
            <strong>{selectedFatura?.faturaNo}</strong> nolu faturayı silmek istediğinizden emin misiniz?
          </Typography>
          <Typography variant="body2" color="error" sx={{ mt: 2 }}>
            Bu işlem geri alınamaz!
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>İptal</Button>
          <Button onClick={handleDelete} variant="contained" color="error">
            Sil
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </MainLayout>
  );
}
