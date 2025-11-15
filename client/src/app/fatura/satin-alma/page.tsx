'use client';

import React, { useState } from 'react';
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
  InputAdornment
} from '@mui/material';
import { Add, Search, Visibility, Edit, Delete } from '@mui/icons-material';
import MainLayout from '@/components/Layout/MainLayout';

export default function SatinAlmaFaturalariPage() {
  const [searchTerm, setSearchTerm] = useState('');

  // Örnek veri - gerçek verileri backend'den çekeceksiniz
  const satinAlmaFaturalari = [
    { 
      id: 1, 
      faturaNo: 'AF-2024-001', 
      tarih: '24.10.2024', 
      tedarikci: 'Bosch Türkiye A.Ş.', 
      tutar: 25000.00,
      odemeDurumu: 'Ödendi',
      vade: '24.11.2024'
    },
    { 
      id: 2, 
      faturaNo: 'AF-2024-002', 
      tarih: '25.10.2024', 
      tedarikci: 'Valeo Otomotiv', 
      tutar: 12300.00,
      odemeDurumu: 'Beklemede',
      vade: '25.11.2024'
    },
    { 
      id: 3, 
      faturaNo: 'AF-2024-003', 
      tarih: '26.10.2024', 
      tedarikci: 'Mahle Filter Sistemleri', 
      tutar: 8750.50,
      odemeDurumu: 'Kısmi Ödendi',
      vade: '26.11.2024'
    },
    { 
      id: 4, 
      faturaNo: 'AF-2024-004', 
      tarih: '27.10.2024', 
      tedarikci: 'Continental Lastik', 
      tutar: 18900.00,
      odemeDurumu: 'Beklemede',
      vade: '27.11.2024'
    },
    { 
      id: 5, 
      faturaNo: 'AF-2024-005', 
      tarih: '28.10.2024', 
      tedarikci: 'Brembo Fren Sistemleri', 
      tutar: 15600.00,
      odemeDurumu: 'Ödendi',
      vade: '28.11.2024'
    },
  ];

  const filteredData = satinAlmaFaturalari.filter(
    fatura => 
      fatura.faturaNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fatura.tedarikci.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { 
      style: 'currency', 
      currency: 'TRY' 
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ödendi':
        return 'success';
      case 'Beklemede':
        return 'warning';
      case 'Kısmi Ödendi':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <MainLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Satın Alma Faturaları
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<Add />}
          sx={{ 
            bgcolor: '#191970',
            '&:hover': { bgcolor: '#0f0f40' }
          }}
        >
          Yeni Satın Alma Faturası
        </Button>
      </Box>

      <Paper sx={{ width: '100%', mb: 2 }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Fatura No veya Tedarikçi Ara..."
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
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
              <TableRow>
                <TableCell><strong>Fatura No</strong></TableCell>
                <TableCell><strong>Tarih</strong></TableCell>
                <TableCell><strong>Tedarikçi</strong></TableCell>
                <TableCell><strong>Vade</strong></TableCell>
                <TableCell align="right"><strong>Tutar</strong></TableCell>
                <TableCell><strong>Durum</strong></TableCell>
                <TableCell align="center"><strong>İşlemler</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((fatura) => (
                  <TableRow 
                    key={fatura.id} 
                    hover
                    sx={{ '&:hover': { bgcolor: '#f9f9f9' } }}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight="600" color="#191970">
                        {fatura.faturaNo}
                      </Typography>
                    </TableCell>
                    <TableCell>{fatura.tarih}</TableCell>
                    <TableCell>{fatura.tedarikci}</TableCell>
                    <TableCell>{fatura.vade}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="600">
                        {formatCurrency(fatura.tutar)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={fatura.odemeDurumu}
                        color={getStatusColor(fatura.odemeDurumu)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Button 
                          size="small" 
                          startIcon={<Visibility />}
                          sx={{ minWidth: 'auto' }}
                        >
                          Görüntüle
                        </Button>
                        <Button 
                          size="small" 
                          color="primary"
                          startIcon={<Edit />}
                          sx={{ minWidth: 'auto' }}
                        >
                          Düzenle
                        </Button>
                        <Button 
                          size="small" 
                          color="error"
                          startIcon={<Delete />}
                          sx={{ minWidth: 'auto' }}
                        >
                          Sil
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      Kayıt bulunamadı
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Toplam {filteredData.length} kayıt gösteriliyor
        </Typography>
      </Box>
    </MainLayout>
  );
}

