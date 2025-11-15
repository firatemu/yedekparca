--
-- PostgreSQL database dump
--

\restrict ZvUAJgBCW7EUIHZf2bGhwyF1QvVrZk3irzACFvaRiJuBlXqRA2a2MIN2rXwcvlQ

-- Dumped from database version 14.19 (Ubuntu 14.19-0ubuntu0.22.04.1)
-- Dumped by pg_dump version 14.19 (Ubuntu 14.19-0ubuntu0.22.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

DROP DATABASE IF EXISTS yedekparca;
--
-- Name: yedekparca; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE yedekparca WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE = 'en_US.UTF-8';


ALTER DATABASE yedekparca OWNER TO postgres;

\unrestrict ZvUAJgBCW7EUIHZf2bGhwyF1QvVrZk3irzACFvaRiJuBlXqRA2a2MIN2rXwcvlQ
\connect yedekparca
\restrict ZvUAJgBCW7EUIHZf2bGhwyF1QvVrZk3irzACFvaRiJuBlXqRA2a2MIN2rXwcvlQ

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: BankaHesapTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."BankaHesapTipi" AS ENUM (
    'VADESIZ',
    'POS'
);


ALTER TYPE public."BankaHesapTipi" OWNER TO yedekparca_user;

--
-- Name: BelgeTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."BelgeTipi" AS ENUM (
    'FATURA',
    'TAHSILAT',
    'ODEME',
    'DEVIR',
    'DUZELTME',
    'CEK_SENET'
);


ALTER TYPE public."BelgeTipi" OWNER TO yedekparca_user;

--
-- Name: BorcAlacak; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."BorcAlacak" AS ENUM (
    'BORC',
    'ALACAK',
    'DEVIR'
);


ALTER TYPE public."BorcAlacak" OWNER TO yedekparca_user;

--
-- Name: CariTip; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."CariTip" AS ENUM (
    'MUSTERI',
    'TEDARIKCI',
    'HER_IKISI'
);


ALTER TYPE public."CariTip" OWNER TO yedekparca_user;

--
-- Name: CekSenetDurum; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."CekSenetDurum" AS ENUM (
    'PORTFOYDE',
    'BANKAYA_VERILDI',
    'TAHSIL_EDILDI',
    'ODENDI',
    'CIRO_EDILDI',
    'IADE_EDILDI',
    'KARSILIKIZ',
    'ODENMEDI'
);


ALTER TYPE public."CekSenetDurum" OWNER TO yedekparca_user;

--
-- Name: CekSenetTip; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."CekSenetTip" AS ENUM (
    'CEK',
    'SENET'
);


ALTER TYPE public."CekSenetTip" OWNER TO yedekparca_user;

--
-- Name: Cinsiyet; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."Cinsiyet" AS ENUM (
    'ERKEK',
    'KADIN',
    'BELIRTILMEMIS'
);


ALTER TYPE public."Cinsiyet" OWNER TO yedekparca_user;

--
-- Name: FaturaDurum; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."FaturaDurum" AS ENUM (
    'ACIK',
    'KAPALI',
    'KISMEN_ODENDI',
    'ONAYLANDI',
    'IPTAL'
);


ALTER TYPE public."FaturaDurum" OWNER TO yedekparca_user;

--
-- Name: FaturaTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."FaturaTipi" AS ENUM (
    'ALIS',
    'SATIS',
    'SATIS_IADE',
    'ALIS_IADE'
);


ALTER TYPE public."FaturaTipi" OWNER TO yedekparca_user;

--
-- Name: HareketTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."HareketTipi" AS ENUM (
    'GIRIS',
    'CIKIS',
    'SATIS',
    'IADE',
    'SAYIM',
    'SAYIM_FAZLA',
    'SAYIM_EKSIK'
);


ALTER TYPE public."HareketTipi" OWNER TO yedekparca_user;

--
-- Name: HavaleTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."HavaleTipi" AS ENUM (
    'GELEN',
    'GIDEN'
);


ALTER TYPE public."HavaleTipi" OWNER TO yedekparca_user;

--
-- Name: KasaHareketTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."KasaHareketTipi" AS ENUM (
    'TAHSILAT',
    'ODEME',
    'HAVALE_GELEN',
    'HAVALE_GIDEN',
    'KREDI_KARTI',
    'VIRMAN',
    'DEVIR',
    'CEK_ALINDI',
    'CEK_VERILDI',
    'SENET_ALINDI',
    'SENET_VERILDI',
    'CEK_TAHSIL',
    'SENET_TAHSIL'
);


ALTER TYPE public."KasaHareketTipi" OWNER TO yedekparca_user;

--
-- Name: KasaTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."KasaTipi" AS ENUM (
    'NAKIT',
    'BANKA',
    'POS',
    'CEK_SENET',
    'FIRMA_KREDI_KARTI'
);


ALTER TYPE public."KasaTipi" OWNER TO yedekparca_user;

--
-- Name: LogAction; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."LogAction" AS ENUM (
    'CREATE',
    'UPDATE',
    'DELETE',
    'DURUM_DEGISIKLIK',
    'IPTAL',
    'RESTORE',
    'SIPARISE_DONUSTU'
);


ALTER TYPE public."LogAction" OWNER TO yedekparca_user;

--
-- Name: MedeniDurum; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."MedeniDurum" AS ENUM (
    'BEKAR',
    'EVLI'
);


ALTER TYPE public."MedeniDurum" OWNER TO yedekparca_user;

--
-- Name: ModuleType; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."ModuleType" AS ENUM (
    'WAREHOUSE',
    'CASHBOX',
    'PERSONNEL',
    'PRODUCT',
    'CUSTOMER',
    'INVOICE_SALES',
    'INVOICE_PURCHASE',
    'ORDER_SALES',
    'ORDER_PURCHASE',
    'INVENTORY_COUNT',
    'TEKLIF'
);


ALTER TYPE public."ModuleType" OWNER TO yedekparca_user;

--
-- Name: OdemeTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."OdemeTipi" AS ENUM (
    'NAKIT',
    'KREDI_KARTI',
    'BANKA_HAVALESI',
    'CEK',
    'SENET'
);


ALTER TYPE public."OdemeTipi" OWNER TO yedekparca_user;

--
-- Name: PersonelOdemeTip; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."PersonelOdemeTip" AS ENUM (
    'MAAS',
    'AVANS',
    'PRIM',
    'KESINTI',
    'ZIMMET',
    'ZIMMET_IADE',
    'HAK_EDIS'
);


ALTER TYPE public."PersonelOdemeTip" OWNER TO yedekparca_user;

--
-- Name: PortfoyTip; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."PortfoyTip" AS ENUM (
    'ALACAK',
    'BORC'
);


ALTER TYPE public."PortfoyTip" OWNER TO yedekparca_user;

--
-- Name: PriceCardType; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."PriceCardType" AS ENUM (
    'SALE',
    'PURCHASE'
);


ALTER TYPE public."PriceCardType" OWNER TO yedekparca_user;

--
-- Name: SayimDurum; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."SayimDurum" AS ENUM (
    'TASLAK',
    'TAMAMLANDI',
    'ONAYLANDI',
    'IPTAL'
);


ALTER TYPE public."SayimDurum" OWNER TO yedekparca_user;

--
-- Name: SayimTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."SayimTipi" AS ENUM (
    'URUN_BAZLI',
    'RAF_BAZLI'
);


ALTER TYPE public."SayimTipi" OWNER TO yedekparca_user;

--
-- Name: SiparisDurum; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."SiparisDurum" AS ENUM (
    'BEKLEMEDE',
    'HAZIRLANIYOR',
    'HAZIRLANDI',
    'FATURALANDI',
    'IPTAL'
);


ALTER TYPE public."SiparisDurum" OWNER TO yedekparca_user;

--
-- Name: SiparisTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."SiparisTipi" AS ENUM (
    'SATIS',
    'SATIN_ALMA'
);


ALTER TYPE public."SiparisTipi" OWNER TO yedekparca_user;

--
-- Name: SirketTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."SirketTipi" AS ENUM (
    'KURUMSAL',
    'SAHIS'
);


ALTER TYPE public."SirketTipi" OWNER TO yedekparca_user;

--
-- Name: StockMoveType; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."StockMoveType" AS ENUM (
    'PUT_AWAY',
    'TRANSFER',
    'PICKING',
    'ADJUSTMENT',
    'SALE',
    'RETURN',
    'DAMAGE'
);


ALTER TYPE public."StockMoveType" OWNER TO yedekparca_user;

--
-- Name: TahsilatTip; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."TahsilatTip" AS ENUM (
    'TAHSILAT',
    'ODEME'
);


ALTER TYPE public."TahsilatTip" OWNER TO yedekparca_user;

--
-- Name: TeklifDurum; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."TeklifDurum" AS ENUM (
    'TEKLIF',
    'ONAYLANDI',
    'REDDEDILDI',
    'SIPARISE_DONUSTU'
);


ALTER TYPE public."TeklifDurum" OWNER TO yedekparca_user;

--
-- Name: TeklifTipi; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."TeklifTipi" AS ENUM (
    'SATIS',
    'SATIN_ALMA'
);


ALTER TYPE public."TeklifTipi" OWNER TO yedekparca_user;

--
-- Name: UserRole; Type: TYPE; Schema: public; Owner: yedekparca_user
--

CREATE TYPE public."UserRole" AS ENUM (
    'ADMIN',
    'USER',
    'MANAGER'
);


ALTER TYPE public."UserRole" OWNER TO yedekparca_user;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO yedekparca_user;

--
-- Name: banka_havale_logs; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.banka_havale_logs (
    id text NOT NULL,
    "bankaHavaleId" text NOT NULL,
    "userId" text,
    "actionType" public."LogAction" NOT NULL,
    changes text,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.banka_havale_logs OWNER TO yedekparca_user;

--
-- Name: banka_havaleler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.banka_havaleler (
    id text NOT NULL,
    "hareketTipi" public."HavaleTipi" NOT NULL,
    "bankaHesabiId" text NOT NULL,
    "cariId" text NOT NULL,
    tutar numeric(15,2) NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    aciklama text,
    "referansNo" text,
    gonderen text,
    alici text,
    "createdBy" text,
    "updatedBy" text,
    "deletedAt" timestamp(3) without time zone,
    "deletedBy" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.banka_havaleler OWNER TO yedekparca_user;

--
-- Name: banka_hesap_hareketler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.banka_hesap_hareketler (
    id text NOT NULL,
    "hesapId" text NOT NULL,
    "hareketTipi" text NOT NULL,
    tutar numeric(15,2) NOT NULL,
    bakiye numeric(15,2) NOT NULL,
    aciklama text,
    "referansNo" text,
    "cariId" text,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.banka_hesap_hareketler OWNER TO yedekparca_user;

--
-- Name: banka_hesaplari; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.banka_hesaplari (
    id text NOT NULL,
    "kasaId" text NOT NULL,
    "hesapKodu" text NOT NULL,
    "hesapAdi" text NOT NULL,
    "bankaAdi" text NOT NULL,
    "subeKodu" text,
    "subeAdi" text,
    "hesapNo" text,
    iban text,
    "hesapTipi" public."BankaHesapTipi" NOT NULL,
    bakiye numeric(15,2) DEFAULT 0 NOT NULL,
    aktif boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.banka_hesaplari OWNER TO yedekparca_user;

--
-- Name: cari_hareketler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.cari_hareketler (
    id text NOT NULL,
    "cariId" text NOT NULL,
    tip public."BorcAlacak" NOT NULL,
    tutar numeric(12,2) NOT NULL,
    aciklama text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    bakiye numeric(12,2) NOT NULL,
    "belgeNo" text,
    "belgeTipi" public."BelgeTipi",
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.cari_hareketler OWNER TO yedekparca_user;

--
-- Name: cariler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.cariler (
    id text NOT NULL,
    "cariKodu" text NOT NULL,
    unvan text NOT NULL,
    tip public."CariTip" NOT NULL,
    "vergiNo" text,
    "vergiDairesi" text,
    telefon text,
    email text,
    adres text,
    yetkili text,
    bakiye numeric(12,2) DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "isimSoyisim" text,
    "tcKimlikNo" text,
    aktif boolean DEFAULT true NOT NULL,
    il text,
    ilce text,
    "sirketTipi" public."SirketTipi" DEFAULT 'KURUMSAL'::public."SirketTipi",
    ulke text DEFAULT 'Türkiye'::text,
    "vadeSuresi" integer
);


ALTER TABLE public.cariler OWNER TO yedekparca_user;

--
-- Name: cek_senet_logs; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.cek_senet_logs (
    id text NOT NULL,
    "cekSenetId" text NOT NULL,
    "userId" text,
    "actionType" public."LogAction" NOT NULL,
    changes text,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.cek_senet_logs OWNER TO yedekparca_user;

--
-- Name: cek_senetler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.cek_senetler (
    id text NOT NULL,
    tip public."CekSenetTip" NOT NULL,
    "portfoyTip" public."PortfoyTip" NOT NULL,
    "cariId" text NOT NULL,
    tutar numeric(15,2) NOT NULL,
    vade timestamp(3) without time zone NOT NULL,
    banka text,
    sube text,
    "hesapNo" text,
    "cekNo" text,
    "seriNo" text,
    durum public."CekSenetDurum",
    "tahsilTarihi" timestamp(3) without time zone,
    "tahsilKasaId" text,
    "ciroEdildi" boolean DEFAULT false NOT NULL,
    "ciroTarihi" timestamp(3) without time zone,
    "ciroEdilen" text,
    aciklama text,
    "createdBy" text,
    "updatedBy" text,
    "deletedAt" timestamp(3) without time zone,
    "deletedBy" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.cek_senetler OWNER TO yedekparca_user;

--
-- Name: code_templates; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.code_templates (
    id text NOT NULL,
    module public."ModuleType" NOT NULL,
    name text NOT NULL,
    prefix text NOT NULL,
    "digitCount" integer DEFAULT 3 NOT NULL,
    "currentValue" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.code_templates OWNER TO yedekparca_user;

--
-- Name: deleted_banka_havaleler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.deleted_banka_havaleler (
    id text NOT NULL,
    "originalId" text NOT NULL,
    "hareketTipi" public."HavaleTipi" NOT NULL,
    "bankaHesabiId" text NOT NULL,
    "bankaHesabiAdi" text NOT NULL,
    "cariId" text NOT NULL,
    "cariUnvan" text NOT NULL,
    tutar numeric(15,2) NOT NULL,
    tarih timestamp(3) without time zone NOT NULL,
    aciklama text,
    "referansNo" text,
    gonderen text,
    alici text,
    "originalCreatedBy" text,
    "originalUpdatedBy" text,
    "originalCreatedAt" timestamp(3) without time zone NOT NULL,
    "originalUpdatedAt" timestamp(3) without time zone NOT NULL,
    "deletedBy" text,
    "deletedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "deleteReason" text
);


ALTER TABLE public.deleted_banka_havaleler OWNER TO yedekparca_user;

--
-- Name: deleted_cek_senetler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.deleted_cek_senetler (
    id text NOT NULL,
    "originalId" text NOT NULL,
    tip public."CekSenetTip" NOT NULL,
    "portfoyTip" public."PortfoyTip" NOT NULL,
    "cariId" text NOT NULL,
    "cariUnvan" text NOT NULL,
    tutar numeric(15,2) NOT NULL,
    vade timestamp(3) without time zone NOT NULL,
    banka text,
    sube text,
    "hesapNo" text,
    "cekNo" text,
    "seriNo" text,
    durum public."CekSenetDurum" NOT NULL,
    "tahsilTarihi" timestamp(3) without time zone,
    "tahsilKasaId" text,
    "ciroEdildi" boolean NOT NULL,
    "ciroTarihi" timestamp(3) without time zone,
    "ciroEdilen" text,
    aciklama text,
    "originalCreatedBy" text,
    "originalUpdatedBy" text,
    "originalCreatedAt" timestamp(3) without time zone NOT NULL,
    "originalUpdatedAt" timestamp(3) without time zone NOT NULL,
    "deletedBy" text,
    "deletedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "deleteReason" text
);


ALTER TABLE public.deleted_cek_senetler OWNER TO yedekparca_user;

--
-- Name: depolar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.depolar (
    id text NOT NULL,
    "depoAdi" text NOT NULL,
    adres text,
    yetkili text,
    telefon text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.depolar OWNER TO yedekparca_user;

--
-- Name: esdeger_gruplar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.esdeger_gruplar (
    id text NOT NULL,
    "grupAdi" text,
    aciklama text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.esdeger_gruplar OWNER TO yedekparca_user;

--
-- Name: fatura_kalemleri; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.fatura_kalemleri (
    id text NOT NULL,
    "faturaId" text NOT NULL,
    "stokId" text NOT NULL,
    miktar integer NOT NULL,
    "birimFiyat" numeric(10,2) NOT NULL,
    "kdvOrani" integer NOT NULL,
    "kdvTutar" numeric(10,2) NOT NULL,
    tutar numeric(10,2) NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    raf text
);


ALTER TABLE public.fatura_kalemleri OWNER TO yedekparca_user;

--
-- Name: fatura_logs; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.fatura_logs (
    id text NOT NULL,
    "faturaId" text NOT NULL,
    "userId" text,
    "actionType" public."LogAction" NOT NULL,
    changes text,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.fatura_logs OWNER TO yedekparca_user;

--
-- Name: fatura_tahsilatlar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.fatura_tahsilatlar (
    id text NOT NULL,
    "faturaId" text NOT NULL,
    "tahsilatId" text NOT NULL,
    tutar numeric(12,2) NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.fatura_tahsilatlar OWNER TO yedekparca_user;

--
-- Name: faturalar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.faturalar (
    id text NOT NULL,
    "faturaNo" text NOT NULL,
    "faturaTipi" public."FaturaTipi" NOT NULL,
    "cariId" text NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    vade timestamp(3) without time zone,
    iskonto numeric(10,2) DEFAULT 0 NOT NULL,
    "toplamTutar" numeric(12,2) NOT NULL,
    "kdvTutar" numeric(12,2) NOT NULL,
    "genelToplam" numeric(12,2) NOT NULL,
    aciklama text,
    durum public."FaturaDurum" DEFAULT 'ACIK'::public."FaturaDurum" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "createdBy" text,
    "deletedAt" timestamp(3) without time zone,
    "deletedBy" text,
    "updatedBy" text,
    "odenecekTutar" numeric(12,2),
    "odenenTutar" numeric(12,2) DEFAULT 0 NOT NULL,
    "siparisNo" text
);


ALTER TABLE public.faturalar OWNER TO yedekparca_user;

--
-- Name: firma_kredi_karti_hareketler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.firma_kredi_karti_hareketler (
    id text NOT NULL,
    "kartId" text NOT NULL,
    tutar numeric(15,2) NOT NULL,
    bakiye numeric(15,2) NOT NULL,
    aciklama text,
    "cariId" text,
    "referansNo" text,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.firma_kredi_karti_hareketler OWNER TO yedekparca_user;

--
-- Name: firma_kredi_kartlari; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.firma_kredi_kartlari (
    id text NOT NULL,
    "kasaId" text NOT NULL,
    "kartKodu" text NOT NULL,
    "kartAdi" text NOT NULL,
    "bankaAdi" text NOT NULL,
    "kartTipi" text,
    "sonDortHane" text,
    "limit" numeric(15,2),
    bakiye numeric(15,2) DEFAULT 0 NOT NULL,
    aktif boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.firma_kredi_kartlari OWNER TO yedekparca_user;

--
-- Name: kasa_hareketler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.kasa_hareketler (
    id text NOT NULL,
    "kasaId" text NOT NULL,
    tutar numeric(15,2) NOT NULL,
    aciklama text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    bakiye numeric(15,2) NOT NULL,
    "belgeNo" text,
    "belgeTipi" text,
    "bsmvTutari" numeric(15,2),
    "cariId" text,
    "createdBy" text,
    "hareketTipi" public."KasaHareketTipi" NOT NULL,
    "komisyonTutari" numeric(15,2),
    "netTutar" numeric(15,2),
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "transferEdildi" boolean DEFAULT false NOT NULL,
    "transferTarihi" timestamp(3) without time zone
);


ALTER TABLE public.kasa_hareketler OWNER TO yedekparca_user;

--
-- Name: kasalar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.kasalar (
    id text NOT NULL,
    "kasaAdi" text NOT NULL,
    bakiye numeric(15,2) DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    aktif boolean DEFAULT true NOT NULL,
    "createdBy" text,
    "kasaKodu" text NOT NULL,
    "kasaTipi" public."KasaTipi" NOT NULL,
    "updatedBy" text
);


ALTER TABLE public.kasalar OWNER TO yedekparca_user;

--
-- Name: locations; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.locations (
    id text NOT NULL,
    "warehouseId" text NOT NULL,
    layer integer NOT NULL,
    level integer NOT NULL,
    code text NOT NULL,
    barcode text NOT NULL,
    name text,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    corridor text NOT NULL,
    section integer NOT NULL,
    side integer NOT NULL
);


ALTER TABLE public.locations OWNER TO yedekparca_user;

--
-- Name: masraf_kategoriler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.masraf_kategoriler (
    id text NOT NULL,
    "kategoriAdi" text NOT NULL,
    aciklama text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.masraf_kategoriler OWNER TO yedekparca_user;

--
-- Name: masraflar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.masraflar (
    id text NOT NULL,
    "kategoriId" text NOT NULL,
    aciklama text NOT NULL,
    tutar numeric(10,2) NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "odemeTipi" public."OdemeTipi" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.masraflar OWNER TO yedekparca_user;

--
-- Name: personel_odemeler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.personel_odemeler (
    id text NOT NULL,
    "personelId" text NOT NULL,
    tip public."PersonelOdemeTip" NOT NULL,
    tutar numeric(10,2) NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    donem text,
    aciklama text,
    "kasaId" text,
    "createdBy" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.personel_odemeler OWNER TO yedekparca_user;

--
-- Name: personeller; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.personeller (
    id text NOT NULL,
    "personelKodu" text NOT NULL,
    "tcKimlikNo" text,
    ad text NOT NULL,
    soyad text NOT NULL,
    "dogumTarihi" timestamp(3) without time zone,
    cinsiyet public."Cinsiyet",
    "medeniDurum" public."MedeniDurum",
    telefon text,
    email text,
    adres text,
    il text,
    ilce text,
    pozisyon text,
    departman text,
    "iseBaslamaTarihi" timestamp(3) without time zone,
    "istenCikisTarihi" timestamp(3) without time zone,
    aktif boolean DEFAULT true NOT NULL,
    maas numeric(10,2),
    "sgkNo" text,
    "ibanNo" text,
    bakiye numeric(10,2) DEFAULT 0 NOT NULL,
    aciklama text,
    "createdBy" text,
    "updatedBy" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "maasGunu" integer
);


ALTER TABLE public.personeller OWNER TO yedekparca_user;

--
-- Name: price_cards; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.price_cards (
    id text NOT NULL,
    stok_id text NOT NULL,
    type public."PriceCardType" NOT NULL,
    price numeric(12,2) NOT NULL,
    currency text DEFAULT 'TRY'::text NOT NULL,
    effective_from timestamp(3) without time zone,
    effective_to timestamp(3) without time zone,
    note text,
    created_by text,
    updated_by text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.price_cards OWNER TO yedekparca_user;

--
-- Name: product_barcodes; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.product_barcodes (
    id text NOT NULL,
    "productId" text NOT NULL,
    barcode text NOT NULL,
    symbology text NOT NULL,
    "isPrimary" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.product_barcodes OWNER TO yedekparca_user;

--
-- Name: product_location_stocks; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.product_location_stocks (
    id text NOT NULL,
    "warehouseId" text NOT NULL,
    "locationId" text NOT NULL,
    "productId" text NOT NULL,
    "qtyOnHand" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.product_location_stocks OWNER TO yedekparca_user;

--
-- Name: raflar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.raflar (
    id text NOT NULL,
    "depoId" text NOT NULL,
    "rafKodu" text NOT NULL,
    aciklama text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.raflar OWNER TO yedekparca_user;

--
-- Name: sayim_kalemleri; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.sayim_kalemleri (
    id text NOT NULL,
    "sayimId" text NOT NULL,
    "stokId" text NOT NULL,
    "locationId" text,
    "sistemMiktari" integer NOT NULL,
    "sayilanMiktar" integer NOT NULL,
    "farkMiktari" integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.sayim_kalemleri OWNER TO yedekparca_user;

--
-- Name: sayimlar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.sayimlar (
    id text NOT NULL,
    "sayimNo" text NOT NULL,
    "sayimTipi" public."SayimTipi" NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    durum public."SayimDurum" DEFAULT 'TASLAK'::public."SayimDurum" NOT NULL,
    aciklama text,
    "createdBy" text,
    "updatedBy" text,
    "onaylayanId" text,
    "onayTarihi" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.sayimlar OWNER TO yedekparca_user;

--
-- Name: siparis_hazirliklar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.siparis_hazirliklar (
    id text NOT NULL,
    "siparisId" text NOT NULL,
    "siparisKalemiId" text NOT NULL,
    "locationId" text NOT NULL,
    miktar integer NOT NULL,
    hazirlayan text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.siparis_hazirliklar OWNER TO yedekparca_user;

--
-- Name: siparis_kalemleri; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.siparis_kalemleri (
    id text NOT NULL,
    "siparisId" text NOT NULL,
    "stokId" text NOT NULL,
    miktar integer NOT NULL,
    "birimFiyat" numeric(10,2) NOT NULL,
    "kdvOrani" integer NOT NULL,
    "kdvTutar" numeric(10,2) NOT NULL,
    tutar numeric(10,2) NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.siparis_kalemleri OWNER TO yedekparca_user;

--
-- Name: siparis_logs; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.siparis_logs (
    id text NOT NULL,
    "siparisId" text NOT NULL,
    "userId" text,
    "actionType" public."LogAction" NOT NULL,
    changes text,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.siparis_logs OWNER TO yedekparca_user;

--
-- Name: siparisler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.siparisler (
    id text NOT NULL,
    "siparisNo" text NOT NULL,
    "siparisTipi" public."SiparisTipi" NOT NULL,
    "cariId" text NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    vade timestamp(3) without time zone,
    iskonto numeric(10,2) DEFAULT 0 NOT NULL,
    "toplamTutar" numeric(12,2) NOT NULL,
    "kdvTutar" numeric(12,2) NOT NULL,
    "genelToplam" numeric(12,2) NOT NULL,
    aciklama text,
    durum public."SiparisDurum" DEFAULT 'BEKLEMEDE'::public."SiparisDurum" NOT NULL,
    "faturaNo" text,
    "createdBy" text,
    "updatedBy" text,
    "deletedAt" timestamp(3) without time zone,
    "deletedBy" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.siparisler OWNER TO yedekparca_user;

--
-- Name: stock_cost_history; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.stock_cost_history (
    id text NOT NULL,
    stok_id text NOT NULL,
    cost numeric(12,4) NOT NULL,
    method text DEFAULT 'WEIGHTED_AVERAGE'::text NOT NULL,
    computed_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    marka text,
    "anaKategori" text,
    "altKategori" text,
    note text
);


ALTER TABLE public.stock_cost_history OWNER TO yedekparca_user;

--
-- Name: stock_moves; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.stock_moves (
    id text NOT NULL,
    "productId" text NOT NULL,
    "fromWarehouseId" text,
    "fromLocationId" text,
    "toWarehouseId" text NOT NULL,
    "toLocationId" text NOT NULL,
    qty integer NOT NULL,
    "moveType" public."StockMoveType" NOT NULL,
    "refType" text,
    "refId" text,
    note text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "createdBy" text
);


ALTER TABLE public.stock_moves OWNER TO yedekparca_user;

--
-- Name: stok_esdegers; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.stok_esdegers (
    id text NOT NULL,
    "stok1Id" text NOT NULL,
    "stok2Id" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.stok_esdegers OWNER TO yedekparca_user;

--
-- Name: stok_hareketleri; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.stok_hareketleri (
    id text NOT NULL,
    "stokId" text NOT NULL,
    "hareketTipi" public."HareketTipi" NOT NULL,
    miktar integer NOT NULL,
    "birimFiyat" numeric(10,2) NOT NULL,
    aciklama text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.stok_hareketleri OWNER TO yedekparca_user;

--
-- Name: stoklar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.stoklar (
    id text NOT NULL,
    "stokKodu" text NOT NULL,
    "stokAdi" text NOT NULL,
    aciklama text,
    birim text NOT NULL,
    "alisFiyati" numeric(10,2) NOT NULL,
    "satisFiyati" numeric(10,2) NOT NULL,
    "kdvOrani" integer DEFAULT 20 NOT NULL,
    "kritikStokMiktari" integer DEFAULT 0 NOT NULL,
    kategori text,
    marka text,
    model text,
    raf text,
    barkod text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "altKategori" text,
    "anaKategori" text,
    oem text,
    olcu text,
    "esdegerGrupId" text
);


ALTER TABLE public.stoklar OWNER TO yedekparca_user;

--
-- Name: tahsilatlar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.tahsilatlar (
    id text NOT NULL,
    "cariId" text NOT NULL,
    "faturaId" text,
    tip public."TahsilatTip" NOT NULL,
    tutar numeric(12,2) NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "odemeTipi" public."OdemeTipi" NOT NULL,
    "kasaId" text,
    aciklama text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "bankaHesapId" text,
    "createdBy" text,
    "firmaKrediKartiId" text
);


ALTER TABLE public.tahsilatlar OWNER TO yedekparca_user;

--
-- Name: teklif_kalemleri; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.teklif_kalemleri (
    id text NOT NULL,
    "teklifId" text NOT NULL,
    "stokId" text NOT NULL,
    miktar integer NOT NULL,
    "birimFiyat" numeric(10,2) NOT NULL,
    "kdvOrani" integer NOT NULL,
    "kdvTutar" numeric(10,2) NOT NULL,
    tutar numeric(10,2) NOT NULL,
    "iskontoOran" numeric(5,2),
    "iskontoTutar" numeric(10,2),
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.teklif_kalemleri OWNER TO yedekparca_user;

--
-- Name: teklif_logs; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.teklif_logs (
    id text NOT NULL,
    "teklifId" text NOT NULL,
    "userId" text,
    "actionType" public."LogAction" NOT NULL,
    changes text,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.teklif_logs OWNER TO yedekparca_user;

--
-- Name: teklifler; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.teklifler (
    id text NOT NULL,
    "teklifNo" text NOT NULL,
    "teklifTipi" public."TeklifTipi" NOT NULL,
    "cariId" text NOT NULL,
    tarih timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "gecerlilikTarihi" timestamp(3) without time zone,
    iskonto numeric(10,2) DEFAULT 0 NOT NULL,
    "toplamTutar" numeric(12,2) NOT NULL,
    "kdvTutar" numeric(12,2) NOT NULL,
    "genelToplam" numeric(12,2) NOT NULL,
    aciklama text,
    durum public."TeklifDurum" DEFAULT 'TEKLIF'::public."TeklifDurum" NOT NULL,
    "siparisId" text,
    "createdBy" text,
    "updatedBy" text,
    "deletedAt" timestamp(3) without time zone,
    "deletedBy" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.teklifler OWNER TO yedekparca_user;

--
-- Name: urun_raflar; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.urun_raflar (
    id text NOT NULL,
    "stokId" text NOT NULL,
    "rafId" text NOT NULL,
    miktar integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.urun_raflar OWNER TO yedekparca_user;

--
-- Name: users; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.users (
    id text NOT NULL,
    email text NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    "fullName" text NOT NULL,
    role public."UserRole" DEFAULT 'USER'::public."UserRole" NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "refreshToken" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.users OWNER TO yedekparca_user;

--
-- Name: warehouses; Type: TABLE; Schema: public; Owner: yedekparca_user
--

CREATE TABLE public.warehouses (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    address text,
    phone text,
    manager text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.warehouses OWNER TO yedekparca_user;

--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
99754856-d6ae-42ba-8880-0bc5c6cc58f5	a254126f807b10a8b5dbe7a0ff6fa13573a2de2c3f2a3519a431b025d16a8a85	2025-10-30 20:42:17.773452+00	20251030204217_init	\N	\N	2025-10-30 20:42:17.627036+00	1
364bb910-4a70-40ba-a851-685aebf1f38b	b349f6eb22f002eb01805b732830e428f9924345c6cc244b3cf2f30c909b365f	2025-10-31 11:56:10.816497+00	20251031115557_add_stok_fields	\N	\N	2025-10-31 11:56:10.762742+00	1
f7998efb-4116-41c6-8971-a24b4b67f956	5ac0da35377c8345e3b92f41679d03ae9a9550b1c4a8b269d76b0b40527c16ed	\N	20251102210000_add_warehouse_location_system	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20251102210000_add_warehouse_location_system\n\nDatabase error code: 42710\n\nDatabase error:\nERROR: type "StockMoveType" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42710), message: "type \\"StockMoveType\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("typecmds.c"), line: Some(1170), routine: Some("DefineEnum") }\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name="20251102210000_add_warehouse_location_system"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name="20251102210000_add_warehouse_location_system"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260	2025-11-07 13:36:25.554221+00	2025-11-07 13:32:40.958223+00	0
f4b7e72b-6095-4a25-8d8b-e737d06140d2	2dcd7007ac763649ee232d4f9a127b7e2302ddba9fee1d01474366135d24f86c	2025-10-31 12:40:13.281711+00	20251031124013_add_esdeger_grup	\N	\N	2025-10-31 12:40:13.13986+00	1
bb2fff06-01ee-47a5-b6e0-c27801628743	5ac0da35377c8345e3b92f41679d03ae9a9550b1c4a8b269d76b0b40527c16ed	2025-11-07 13:36:25.558027+00	20251102210000_add_warehouse_location_system		\N	2025-11-07 13:36:25.558027+00	0
e6a546a4-6fd1-4608-a8f8-6a972f0fc32c	f9b6e72c20ff3672154091a5ee10251b2fca151e80b58fc6882cbae46d1cb7e1	2025-10-31 16:28:57.834945+00	20251031162857_add_sahis_sirketi_fields	\N	\N	2025-10-31 16:28:57.799208+00	1
026a9ec9-34f2-4533-ad5a-8ec34534e78d	f513b9f729691e8a9062dbff86fde5981b9d67cd94488e6b26da71829a953200	2025-10-31 17:53:01.193283+00	20251031175300_add_cari_hareket_fields	\N	\N	2025-10-31 17:53:00.990882+00	1
f94adf2f-d805-4a84-b937-2052b0c5658a	fc077df4673839619fbe3aefc75e6a1cd499154c862880abd7c63c9d37d26385	2025-10-31 18:26:24.210192+00	20251031182624_add_cari_aktif_and_address_fields	\N	\N	2025-10-31 18:26:24.204667+00	1
956ddd16-97b5-49ad-97a5-c9888906453d	ef9e1b99b4b24b4a9ff6c41abc1dd2ad9e81e22042167f7833d8708f69fdd4d8	2025-10-31 21:13:33.876567+00	20251031211333_add_onaylandi_status	\N	\N	2025-10-31 21:13:33.872376+00	1
ebe4f280-bd6f-42af-a982-c23fb173743e	ad53aead51814d8bb93c531685bd9b571d27f5bd471b3bf23b3ee7f626050378	2025-10-31 21:19:15.739169+00	20251031211915_add_iptal_status	\N	\N	2025-10-31 21:19:15.735589+00	1
d2a91e3a-d60b-49cd-b20d-98654ed12476	458f1f419df16c7edf34a458916bd1dc231c2a68fd9f152b90ee5e5a5a00b604	2025-10-31 21:50:20.04279+00	20251031215019_add_audit_and_soft_delete	\N	\N	2025-10-31 21:50:19.936217+00	1
42f579f2-18b6-4c0d-8a5c-f838d5619206	5ac0da35377c8345e3b92f41679d03ae9a9550b1c4a8b269d76b0b40527c16ed	\N	20251102210000_add_warehouse_location_system	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20251102210000_add_warehouse_location_system\n\nDatabase error code: 42710\n\nDatabase error:\nERROR: type "StockMoveType" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42710), message: "type \\"StockMoveType\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("typecmds.c"), line: Some(1170), routine: Some("DefineEnum") }\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name="20251102210000_add_warehouse_location_system"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name="20251102210000_add_warehouse_location_system"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260	2025-11-07 13:32:35.825732+00	2025-11-07 13:21:49.194334+00	0
f1fdf20e-d2ef-4c0d-be9e-d8057162d3da	a5d80d621f7ccab00c74827ae09ed758030c4240d2bf88a3d707adb743b18241	\N	20251103_refactor_corridor_side_section	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20251103_refactor_corridor_side_section\n\nDatabase error code: 42701\n\nDatabase error:\nERROR: column "corridor" of relation "locations" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42701), message: "column \\"corridor\\" of relation \\"locations\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("tablecmds.c"), line: Some(7083), routine: Some("check_for_column_name_collision") }\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name="20251103_refactor_corridor_side_section"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name="20251103_refactor_corridor_side_section"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260	2025-11-07 14:35:41.192661+00	2025-11-07 13:36:30.650723+00	0
6d98ccd4-f1c2-4bba-9249-dd102eee35bb	a5d80d621f7ccab00c74827ae09ed758030c4240d2bf88a3d707adb743b18241	\N	20251103_refactor_corridor_side_section	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20251103_refactor_corridor_side_section\n\nDatabase error code: 42701\n\nDatabase error:\nERROR: column "corridor" of relation "locations" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42701), message: "column \\"corridor\\" of relation \\"locations\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("tablecmds.c"), line: Some(7083), routine: Some("check_for_column_name_collision") }\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name="20251103_refactor_corridor_side_section"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name="20251103_refactor_corridor_side_section"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260	2025-11-07 14:36:09.628891+00	2025-11-07 14:35:56.446744+00	0
8709a66b-4eab-4eaf-800a-733be97aeb50	a5d80d621f7ccab00c74827ae09ed758030c4240d2bf88a3d707adb743b18241	2025-11-07 14:36:09.631615+00	20251103_refactor_corridor_side_section		\N	2025-11-07 14:36:09.631615+00	0
3663bf07-26fd-448a-8fc9-bf5e9412a2e6	04fca2b71f6f100ac45ca82a5ffe138e4f4199d33df70a44dc7352c40aea73c5	\N	20251107_readd_price_cards	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20251107_readd_price_cards\n\nDatabase error code: 42883\n\nDatabase error:\nERROR: function uuid_generate_v4() does not exist\nHINT: No function matches the given name and argument types. You might need to add explicit type casts.\n\nPosition:\n[1m  7[0m END\n[1m  8[0m $$;\n[1m  9[0m\n[1m 10[0m -- Create price_cards table\n[1m 11[0m CREATE TABLE IF NOT EXISTS "price_cards" (\n[1m 12[1;31m     "id" UUID NOT NULL DEFAULT uuid_generate_v4(),[0m\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42883), message: "function uuid_generate_v4() does not exist", detail: None, hint: Some("No function matches the given name and argument types. You might need to add explicit type casts."), position: Some(Original(339)), where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("parse_func.c"), line: Some(629), routine: Some("ParseFuncOrColumn") }\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name="20251107_readd_price_cards"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name="20251107_readd_price_cards"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260	2025-11-07 14:36:50.611605+00	2025-11-07 14:36:24.370774+00	0
74465bb9-b481-4255-8200-e7139853b361	2e1dc854dcc2fdf8347b6cd0d4d776a60f6e8d1aafd94b301b1fa47be36775b8	2025-11-07 14:38:16.825147+00	20251107_readd_price_cards	\N	\N	2025-11-07 14:38:16.630711+00	1
2e3782db-1a72-47f8-9202-4c024e8fe075	9e7bffc2ba977ea8544f7f3681e28b3611f848442b7d38555a2b5314bfa1e177	\N	20251107_readd_price_cards	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20251107_readd_price_cards\n\nDatabase error code: 42804\n\nDatabase error:\nERROR: foreign key constraint "price_cards_stok_id_fkey" cannot be implemented\nDETAIL: Key columns "stok_id" and "id" are of incompatible types: uuid and text.\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42804), message: "foreign key constraint \\"price_cards_stok_id_fkey\\" cannot be implemented", detail: Some("Key columns \\"stok_id\\" and \\"id\\" are of incompatible types: uuid and text."), hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("tablecmds.c"), line: Some(9308), routine: Some("ATAddForeignKeyConstraint") }\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name="20251107_readd_price_cards"\n             at schema-engine/connectors/sql-schema-connector/src/apply_migration.rs:113\n   1: schema_commands::commands::apply_migrations::Applying migration\n           with migration_name="20251107_readd_price_cards"\n             at schema-engine/commands/src/commands/apply_migrations.rs:95\n   2: schema_core::state::ApplyMigrations\n             at schema-engine/core/src/state.rs:260	2025-11-07 14:38:04.467148+00	2025-11-07 14:37:02.941419+00	0
713176dc-7a50-4ac5-b4db-3ce82a69238e	e38dc7fbc4849b3c7d59bfb60a74ef13aaa976b384e9e8b498e4e3356f6cd6b2	2025-11-12 07:22:25.19844+00	20251112102210_add_teklif_models		\N	2025-11-12 07:22:25.19844+00	0
\.


--
-- Data for Name: banka_havale_logs; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.banka_havale_logs (id, "bankaHavaleId", "userId", "actionType", changes, "ipAddress", "userAgent", "createdAt") FROM stdin;
\.


--
-- Data for Name: banka_havaleler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.banka_havaleler (id, "hareketTipi", "bankaHesabiId", "cariId", tutar, tarih, aciklama, "referansNo", gonderen, alici, "createdBy", "updatedBy", "deletedAt", "deletedBy", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: banka_hesap_hareketler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.banka_hesap_hareketler (id, "hesapId", "hareketTipi", tutar, bakiye, aciklama, "referansNo", "cariId", tarih, "createdAt") FROM stdin;
\.


--
-- Data for Name: banka_hesaplari; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.banka_hesaplari (id, "kasaId", "hesapKodu", "hesapAdi", "bankaAdi", "subeKodu", "subeAdi", "hesapNo", iban, "hesapTipi", bakiye, aktif, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: cari_hareketler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.cari_hareketler (id, "cariId", tip, tutar, aciklama, "createdAt", bakiye, "belgeNo", "belgeTipi", tarih, "updatedAt") FROM stdin;
\.


--
-- Data for Name: cariler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.cariler (id, "cariKodu", unvan, tip, "vergiNo", "vergiDairesi", telefon, email, adres, yetkili, bakiye, "createdAt", "updatedAt", "isimSoyisim", "tcKimlikNo", aktif, il, ilce, "sirketTipi", ulke, "vadeSuresi") FROM stdin;
\.


--
-- Data for Name: cek_senet_logs; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.cek_senet_logs (id, "cekSenetId", "userId", "actionType", changes, "ipAddress", "userAgent", "createdAt") FROM stdin;
\.


--
-- Data for Name: cek_senetler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.cek_senetler (id, tip, "portfoyTip", "cariId", tutar, vade, banka, sube, "hesapNo", "cekNo", "seriNo", durum, "tahsilTarihi", "tahsilKasaId", "ciroEdildi", "ciroTarihi", "ciroEdilen", aciklama, "createdBy", "updatedBy", "deletedAt", "deletedBy", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: code_templates; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.code_templates (id, module, name, prefix, "digitCount", "currentValue", "isActive", "createdAt", "updatedAt") FROM stdin;
cf8b63bf-933a-46bc-8259-0445798da43a	INVOICE_SALES	Satış Faturası No	SF	5	0	t	2025-11-03 16:01:46.973	2025-11-03 16:01:46.973
785b00b2-bb05-4025-aa6b-20829c67862d	INVOICE_PURCHASE	Alış Faturası No	AF	5	0	t	2025-11-03 16:01:46.98	2025-11-03 16:01:46.98
ce621b22-953b-4fce-bdbf-d58277c34797	TEKLIF	Teklif No	TK	5	0	t	2025-11-12 17:10:44.344	2025-11-12 17:10:44.344
544704f7-ebb4-44e9-82c7-9977a9b2bac5	WAREHOUSE	Depo Kodu	D	3	0	t	2025-11-03 16:01:46.913	2025-11-12 16:58:37.146
9159524f-6321-4d2c-b1fc-c0a313bb1771	CASHBOX	Kasa Kodu	K	3	0	t	2025-11-03 16:01:46.941	2025-11-12 16:58:40.009
85cf0349-434f-4488-91c1-54e099f00a0a	PERSONNEL	Personel Kodu	P	4	0	t	2025-11-03 16:01:46.948	2025-11-12 16:58:42.847
057fe3d8-aaa9-4f94-80d6-2a4b2b0931b6	PRODUCT	Ürün Kodu	AZM-	4	0	t	2025-11-03 16:01:46.953	2025-11-12 16:58:45.005
5a75c64c-4206-4720-ba2d-23d8d20829e4	CUSTOMER	Cari Kodu	C	4	0	t	2025-11-03 16:01:46.967	2025-11-12 16:58:47.163
1b4e6b82-88a6-408a-b226-a4a84d19c777	ORDER_SALES	Satış Siparişi No	SS	5	0	t	2025-11-12 17:10:06.936	2025-11-12 17:10:06.936
3fa2c62d-1d4c-4430-80cc-5375e2d91c0a	ORDER_PURCHASE	Satın Alma Siparişi No	SA	5	0	t	2025-11-12 17:10:06.953	2025-11-12 17:10:06.953
0f33cf33-69e0-49ab-891f-417897ee7b9d	INVENTORY_COUNT	Sayım No	SY	5	0	t	2025-11-12 17:10:06.959	2025-11-12 17:10:06.959
\.


--
-- Data for Name: deleted_banka_havaleler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.deleted_banka_havaleler (id, "originalId", "hareketTipi", "bankaHesabiId", "bankaHesabiAdi", "cariId", "cariUnvan", tutar, tarih, aciklama, "referansNo", gonderen, alici, "originalCreatedBy", "originalUpdatedBy", "originalCreatedAt", "originalUpdatedAt", "deletedBy", "deletedAt", "deleteReason") FROM stdin;
\.


--
-- Data for Name: deleted_cek_senetler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.deleted_cek_senetler (id, "originalId", tip, "portfoyTip", "cariId", "cariUnvan", tutar, vade, banka, sube, "hesapNo", "cekNo", "seriNo", durum, "tahsilTarihi", "tahsilKasaId", "ciroEdildi", "ciroTarihi", "ciroEdilen", aciklama, "originalCreatedBy", "originalUpdatedBy", "originalCreatedAt", "originalUpdatedAt", "deletedBy", "deletedAt", "deleteReason") FROM stdin;
\.


--
-- Data for Name: depolar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.depolar (id, "depoAdi", adres, yetkili, telefon, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: esdeger_gruplar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.esdeger_gruplar (id, "grupAdi", aciklama, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: fatura_kalemleri; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.fatura_kalemleri (id, "faturaId", "stokId", miktar, "birimFiyat", "kdvOrani", "kdvTutar", tutar, "createdAt", raf) FROM stdin;
\.


--
-- Data for Name: fatura_logs; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.fatura_logs (id, "faturaId", "userId", "actionType", changes, "ipAddress", "userAgent", "createdAt") FROM stdin;
\.


--
-- Data for Name: fatura_tahsilatlar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.fatura_tahsilatlar (id, "faturaId", "tahsilatId", tutar, "createdAt") FROM stdin;
\.


--
-- Data for Name: faturalar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.faturalar (id, "faturaNo", "faturaTipi", "cariId", tarih, vade, iskonto, "toplamTutar", "kdvTutar", "genelToplam", aciklama, durum, "createdAt", "updatedAt", "createdBy", "deletedAt", "deletedBy", "updatedBy", "odenecekTutar", "odenenTutar", "siparisNo") FROM stdin;
\.


--
-- Data for Name: firma_kredi_karti_hareketler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.firma_kredi_karti_hareketler (id, "kartId", tutar, bakiye, aciklama, "cariId", "referansNo", tarih, "createdAt") FROM stdin;
\.


--
-- Data for Name: firma_kredi_kartlari; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.firma_kredi_kartlari (id, "kasaId", "kartKodu", "kartAdi", "bankaAdi", "kartTipi", "sonDortHane", "limit", bakiye, aktif, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: kasa_hareketler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.kasa_hareketler (id, "kasaId", tutar, aciklama, "createdAt", bakiye, "belgeNo", "belgeTipi", "bsmvTutari", "cariId", "createdBy", "hareketTipi", "komisyonTutari", "netTutar", tarih, "transferEdildi", "transferTarihi") FROM stdin;
\.


--
-- Data for Name: kasalar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.kasalar (id, "kasaAdi", bakiye, "createdAt", "updatedAt", aktif, "createdBy", "kasaKodu", "kasaTipi", "updatedBy") FROM stdin;
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.locations (id, "warehouseId", layer, level, code, barcode, name, active, "createdAt", "updatedAt", corridor, section, side) FROM stdin;
\.


--
-- Data for Name: masraf_kategoriler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.masraf_kategoriler (id, "kategoriAdi", aciklama, "createdAt", "updatedAt") FROM stdin;
228d1356-e137-4ffe-a5ba-2c2d807012eb	Kira Giderleri	İşyeri, depo vb. kira ödemeleri	2025-11-01 20:58:07.502	2025-11-01 20:58:07.502
5045a40f-64c3-4765-9f75-5782a3925978	Personel Maaşları	Çalışan maaş ödemeleri	2025-11-01 20:58:07.549	2025-11-01 20:58:07.549
70bce854-5858-4a98-b861-c44d9445c0a4	Elektrik ve Su	Elektrik, su, doğalgaz faturaları	2025-11-01 20:58:07.554	2025-11-01 20:58:07.554
d2859896-1432-4610-88a2-739c7bf4aed5	Telefon ve İnternet	İletişim giderleri	2025-11-01 20:58:07.559	2025-11-01 20:58:07.559
a227102a-828b-42cb-9bb9-d951178277ee	Kırtasiye	Ofis malzemeleri ve kırtasiye giderleri	2025-11-01 20:58:07.565	2025-11-01 20:58:07.565
29f076ee-8b86-4089-adbc-e9382eb488b2	Yakıt	Araç yakıt giderleri	2025-11-01 20:58:07.57	2025-11-01 20:58:07.57
f9554f3c-ff7a-42e0-863f-17d51ecdaf3b	Bakım ve Onarım	Araç, makine bakım giderleri	2025-11-01 20:58:07.573	2025-11-01 20:58:07.573
a27f55f7-cbaf-42eb-b296-969513d2e092	Vergi ve Harçlar	Resmi vergi ve harç ödemeleri	2025-11-01 20:58:07.577	2025-11-01 20:58:07.577
cfff4fb2-b8cc-4ee3-8332-830d0dde2544	Sigorta	Sigorta primleri	2025-11-01 20:58:07.58	2025-11-01 20:58:07.58
0456754e-f169-485e-8f18-4c85b1b8b534	Reklam ve Pazarlama	Reklam, tanıtım giderleri	2025-11-01 20:58:07.584	2025-11-01 20:58:07.584
e94d10ab-c0dd-46c2-baae-e87a624f2297	Yemek	Personel yemek giderleri	2025-11-01 20:58:07.588	2025-11-01 20:58:07.588
ce14e796-1abc-4f73-9500-7d2f26125fad	Ulaşım	Seyahat ve ulaşım giderleri	2025-11-01 20:58:07.592	2025-11-01 20:58:07.592
461a80bf-7033-40dc-8469-8e5871445b4f	Danışmanlık	Muhasebe, hukuk danışmanlık giderleri	2025-11-01 20:58:07.597	2025-11-01 20:58:07.597
aa5a1c44-017b-47d5-bc86-d245dd860495	Diğer Giderler	Diğer çeşitli masraflar	2025-11-01 20:58:07.602	2025-11-01 20:58:07.602
\.


--
-- Data for Name: masraflar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.masraflar (id, "kategoriId", aciklama, tutar, tarih, "odemeTipi", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: personel_odemeler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.personel_odemeler (id, "personelId", tip, tutar, tarih, donem, aciklama, "kasaId", "createdBy", "createdAt") FROM stdin;
\.


--
-- Data for Name: personeller; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.personeller (id, "personelKodu", "tcKimlikNo", ad, soyad, "dogumTarihi", cinsiyet, "medeniDurum", telefon, email, adres, il, ilce, pozisyon, departman, "iseBaslamaTarihi", "istenCikisTarihi", aktif, maas, "sgkNo", "ibanNo", bakiye, aciklama, "createdBy", "updatedBy", "createdAt", "updatedAt", "maasGunu") FROM stdin;
\.


--
-- Data for Name: price_cards; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.price_cards (id, stok_id, type, price, currency, effective_from, effective_to, note, created_by, updated_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: product_barcodes; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.product_barcodes (id, "productId", barcode, symbology, "isPrimary", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: product_location_stocks; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.product_location_stocks (id, "warehouseId", "locationId", "productId", "qtyOnHand", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: raflar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.raflar (id, "depoId", "rafKodu", aciklama, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: sayim_kalemleri; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.sayim_kalemleri (id, "sayimId", "stokId", "locationId", "sistemMiktari", "sayilanMiktar", "farkMiktari", "createdAt") FROM stdin;
\.


--
-- Data for Name: sayimlar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.sayimlar (id, "sayimNo", "sayimTipi", tarih, durum, aciklama, "createdBy", "updatedBy", "onaylayanId", "onayTarihi", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: siparis_hazirliklar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.siparis_hazirliklar (id, "siparisId", "siparisKalemiId", "locationId", miktar, hazirlayan, "createdAt") FROM stdin;
\.


--
-- Data for Name: siparis_kalemleri; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.siparis_kalemleri (id, "siparisId", "stokId", miktar, "birimFiyat", "kdvOrani", "kdvTutar", tutar, "createdAt") FROM stdin;
\.


--
-- Data for Name: siparis_logs; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.siparis_logs (id, "siparisId", "userId", "actionType", changes, "ipAddress", "userAgent", "createdAt") FROM stdin;
\.


--
-- Data for Name: siparisler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.siparisler (id, "siparisNo", "siparisTipi", "cariId", tarih, vade, iskonto, "toplamTutar", "kdvTutar", "genelToplam", aciklama, durum, "faturaNo", "createdBy", "updatedBy", "deletedAt", "deletedBy", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: stock_cost_history; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.stock_cost_history (id, stok_id, cost, method, computed_at, marka, "anaKategori", "altKategori", note) FROM stdin;
\.


--
-- Data for Name: stock_moves; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.stock_moves (id, "productId", "fromWarehouseId", "fromLocationId", "toWarehouseId", "toLocationId", qty, "moveType", "refType", "refId", note, "createdAt", "createdBy") FROM stdin;
\.


--
-- Data for Name: stok_esdegers; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.stok_esdegers (id, "stok1Id", "stok2Id", "createdAt") FROM stdin;
\.


--
-- Data for Name: stok_hareketleri; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.stok_hareketleri (id, "stokId", "hareketTipi", miktar, "birimFiyat", aciklama, "createdAt") FROM stdin;
\.


--
-- Data for Name: stoklar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.stoklar (id, "stokKodu", "stokAdi", aciklama, birim, "alisFiyati", "satisFiyati", "kdvOrani", "kritikStokMiktari", kategori, marka, model, raf, barkod, "createdAt", "updatedAt", "altKategori", "anaKategori", oem, olcu, "esdegerGrupId") FROM stdin;
\.


--
-- Data for Name: tahsilatlar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.tahsilatlar (id, "cariId", "faturaId", tip, tutar, tarih, "odemeTipi", "kasaId", aciklama, "createdAt", "updatedAt", "bankaHesapId", "createdBy", "firmaKrediKartiId") FROM stdin;
\.


--
-- Data for Name: teklif_kalemleri; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.teklif_kalemleri (id, "teklifId", "stokId", miktar, "birimFiyat", "kdvOrani", "kdvTutar", tutar, "iskontoOran", "iskontoTutar", "createdAt") FROM stdin;
\.


--
-- Data for Name: teklif_logs; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.teklif_logs (id, "teklifId", "userId", "actionType", changes, "ipAddress", "userAgent", "createdAt") FROM stdin;
\.


--
-- Data for Name: teklifler; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.teklifler (id, "teklifNo", "teklifTipi", "cariId", tarih, "gecerlilikTarihi", iskonto, "toplamTutar", "kdvTutar", "genelToplam", aciklama, durum, "siparisId", "createdBy", "updatedBy", "deletedAt", "deletedBy", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: urun_raflar; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.urun_raflar (id, "stokId", "rafId", miktar, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.users (id, email, username, password, "fullName", role, "isActive", "refreshToken", "createdAt", "updatedAt") FROM stdin;
56fdab02-13ad-4441-b755-862f88d6e7cb	admin@stnoto.com	admin	$2b$10$eTnlne.aiw8pbO7X45jm7.joUO97RDuQzAQAeSsEU1rfwE/ajRKnq	Sistem Yöneticisi	ADMIN	t	$2b$10$P/8XyXxJ2ghD/XOu8g8d/OKfdOkq2Y.XhouhpriZnSsO6vrbykDna	2025-10-30 20:58:08.091	2025-11-12 17:06:58.866
\.


--
-- Data for Name: warehouses; Type: TABLE DATA; Schema: public; Owner: yedekparca_user
--

COPY public.warehouses (id, code, name, active, address, phone, manager, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: banka_havale_logs banka_havale_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havale_logs
    ADD CONSTRAINT banka_havale_logs_pkey PRIMARY KEY (id);


--
-- Name: banka_havaleler banka_havaleler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havaleler
    ADD CONSTRAINT banka_havaleler_pkey PRIMARY KEY (id);


--
-- Name: banka_hesap_hareketler banka_hesap_hareketler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_hesap_hareketler
    ADD CONSTRAINT banka_hesap_hareketler_pkey PRIMARY KEY (id);


--
-- Name: banka_hesaplari banka_hesaplari_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_hesaplari
    ADD CONSTRAINT banka_hesaplari_pkey PRIMARY KEY (id);


--
-- Name: cari_hareketler cari_hareketler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cari_hareketler
    ADD CONSTRAINT cari_hareketler_pkey PRIMARY KEY (id);


--
-- Name: cariler cariler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cariler
    ADD CONSTRAINT cariler_pkey PRIMARY KEY (id);


--
-- Name: cek_senet_logs cek_senet_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senet_logs
    ADD CONSTRAINT cek_senet_logs_pkey PRIMARY KEY (id);


--
-- Name: cek_senetler cek_senetler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senetler
    ADD CONSTRAINT cek_senetler_pkey PRIMARY KEY (id);


--
-- Name: code_templates code_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.code_templates
    ADD CONSTRAINT code_templates_pkey PRIMARY KEY (id);


--
-- Name: deleted_banka_havaleler deleted_banka_havaleler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.deleted_banka_havaleler
    ADD CONSTRAINT deleted_banka_havaleler_pkey PRIMARY KEY (id);


--
-- Name: deleted_cek_senetler deleted_cek_senetler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.deleted_cek_senetler
    ADD CONSTRAINT deleted_cek_senetler_pkey PRIMARY KEY (id);


--
-- Name: depolar depolar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.depolar
    ADD CONSTRAINT depolar_pkey PRIMARY KEY (id);


--
-- Name: esdeger_gruplar esdeger_gruplar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.esdeger_gruplar
    ADD CONSTRAINT esdeger_gruplar_pkey PRIMARY KEY (id);


--
-- Name: fatura_kalemleri fatura_kalemleri_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_kalemleri
    ADD CONSTRAINT fatura_kalemleri_pkey PRIMARY KEY (id);


--
-- Name: fatura_logs fatura_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_logs
    ADD CONSTRAINT fatura_logs_pkey PRIMARY KEY (id);


--
-- Name: fatura_tahsilatlar fatura_tahsilatlar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_tahsilatlar
    ADD CONSTRAINT fatura_tahsilatlar_pkey PRIMARY KEY (id);


--
-- Name: faturalar faturalar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.faturalar
    ADD CONSTRAINT faturalar_pkey PRIMARY KEY (id);


--
-- Name: firma_kredi_karti_hareketler firma_kredi_karti_hareketler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.firma_kredi_karti_hareketler
    ADD CONSTRAINT firma_kredi_karti_hareketler_pkey PRIMARY KEY (id);


--
-- Name: firma_kredi_kartlari firma_kredi_kartlari_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.firma_kredi_kartlari
    ADD CONSTRAINT firma_kredi_kartlari_pkey PRIMARY KEY (id);


--
-- Name: kasa_hareketler kasa_hareketler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.kasa_hareketler
    ADD CONSTRAINT kasa_hareketler_pkey PRIMARY KEY (id);


--
-- Name: kasalar kasalar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.kasalar
    ADD CONSTRAINT kasalar_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: masraf_kategoriler masraf_kategoriler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.masraf_kategoriler
    ADD CONSTRAINT masraf_kategoriler_pkey PRIMARY KEY (id);


--
-- Name: masraflar masraflar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.masraflar
    ADD CONSTRAINT masraflar_pkey PRIMARY KEY (id);


--
-- Name: personel_odemeler personel_odemeler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.personel_odemeler
    ADD CONSTRAINT personel_odemeler_pkey PRIMARY KEY (id);


--
-- Name: personeller personeller_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.personeller
    ADD CONSTRAINT personeller_pkey PRIMARY KEY (id);


--
-- Name: price_cards price_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.price_cards
    ADD CONSTRAINT price_cards_pkey PRIMARY KEY (id);


--
-- Name: product_barcodes product_barcodes_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.product_barcodes
    ADD CONSTRAINT product_barcodes_pkey PRIMARY KEY (id);


--
-- Name: product_location_stocks product_location_stocks_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.product_location_stocks
    ADD CONSTRAINT product_location_stocks_pkey PRIMARY KEY (id);


--
-- Name: raflar raflar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.raflar
    ADD CONSTRAINT raflar_pkey PRIMARY KEY (id);


--
-- Name: sayim_kalemleri sayim_kalemleri_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayim_kalemleri
    ADD CONSTRAINT sayim_kalemleri_pkey PRIMARY KEY (id);


--
-- Name: sayimlar sayimlar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayimlar
    ADD CONSTRAINT sayimlar_pkey PRIMARY KEY (id);


--
-- Name: siparis_hazirliklar siparis_hazirliklar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_hazirliklar
    ADD CONSTRAINT siparis_hazirliklar_pkey PRIMARY KEY (id);


--
-- Name: siparis_kalemleri siparis_kalemleri_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_kalemleri
    ADD CONSTRAINT siparis_kalemleri_pkey PRIMARY KEY (id);


--
-- Name: siparis_logs siparis_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_logs
    ADD CONSTRAINT siparis_logs_pkey PRIMARY KEY (id);


--
-- Name: siparisler siparisler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparisler
    ADD CONSTRAINT siparisler_pkey PRIMARY KEY (id);


--
-- Name: stock_cost_history stock_cost_history_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_cost_history
    ADD CONSTRAINT stock_cost_history_pkey PRIMARY KEY (id);


--
-- Name: stock_moves stock_moves_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_moves
    ADD CONSTRAINT stock_moves_pkey PRIMARY KEY (id);


--
-- Name: stok_esdegers stok_esdegers_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stok_esdegers
    ADD CONSTRAINT stok_esdegers_pkey PRIMARY KEY (id);


--
-- Name: stok_hareketleri stok_hareketleri_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stok_hareketleri
    ADD CONSTRAINT stok_hareketleri_pkey PRIMARY KEY (id);


--
-- Name: stoklar stoklar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stoklar
    ADD CONSTRAINT stoklar_pkey PRIMARY KEY (id);


--
-- Name: tahsilatlar tahsilatlar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.tahsilatlar
    ADD CONSTRAINT tahsilatlar_pkey PRIMARY KEY (id);


--
-- Name: teklif_kalemleri teklif_kalemleri_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklif_kalemleri
    ADD CONSTRAINT teklif_kalemleri_pkey PRIMARY KEY (id);


--
-- Name: teklif_logs teklif_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklif_logs
    ADD CONSTRAINT teklif_logs_pkey PRIMARY KEY (id);


--
-- Name: teklifler teklifler_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklifler
    ADD CONSTRAINT teklifler_pkey PRIMARY KEY (id);


--
-- Name: urun_raflar urun_raflar_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.urun_raflar
    ADD CONSTRAINT urun_raflar_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: warehouses warehouses_pkey; Type: CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.warehouses
    ADD CONSTRAINT warehouses_pkey PRIMARY KEY (id);


--
-- Name: banka_havale_logs_bankaHavaleId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_havale_logs_bankaHavaleId_idx" ON public.banka_havale_logs USING btree ("bankaHavaleId");


--
-- Name: banka_havale_logs_userId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_havale_logs_userId_idx" ON public.banka_havale_logs USING btree ("userId");


--
-- Name: banka_havaleler_bankaHesabiId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_havaleler_bankaHesabiId_idx" ON public.banka_havaleler USING btree ("bankaHesabiId");


--
-- Name: banka_havaleler_cariId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_havaleler_cariId_idx" ON public.banka_havaleler USING btree ("cariId");


--
-- Name: banka_havaleler_hareketTipi_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_havaleler_hareketTipi_idx" ON public.banka_havaleler USING btree ("hareketTipi");


--
-- Name: banka_havaleler_tarih_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX banka_havaleler_tarih_idx ON public.banka_havaleler USING btree (tarih);


--
-- Name: banka_hesap_hareketler_hesapId_tarih_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_hesap_hareketler_hesapId_tarih_idx" ON public.banka_hesap_hareketler USING btree ("hesapId", tarih);


--
-- Name: banka_hesaplari_hesapKodu_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "banka_hesaplari_hesapKodu_key" ON public.banka_hesaplari USING btree ("hesapKodu");


--
-- Name: banka_hesaplari_hesapTipi_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_hesaplari_hesapTipi_idx" ON public.banka_hesaplari USING btree ("hesapTipi");


--
-- Name: banka_hesaplari_kasaId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "banka_hesaplari_kasaId_idx" ON public.banka_hesaplari USING btree ("kasaId");


--
-- Name: cari_hareketler_cariId_tarih_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "cari_hareketler_cariId_tarih_idx" ON public.cari_hareketler USING btree ("cariId", tarih);


--
-- Name: cariler_cariKodu_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "cariler_cariKodu_key" ON public.cariler USING btree ("cariKodu");


--
-- Name: cek_senet_logs_cekSenetId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "cek_senet_logs_cekSenetId_idx" ON public.cek_senet_logs USING btree ("cekSenetId");


--
-- Name: cek_senet_logs_userId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "cek_senet_logs_userId_idx" ON public.cek_senet_logs USING btree ("userId");


--
-- Name: cek_senetler_cariId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "cek_senetler_cariId_idx" ON public.cek_senetler USING btree ("cariId");


--
-- Name: cek_senetler_durum_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX cek_senetler_durum_idx ON public.cek_senetler USING btree (durum);


--
-- Name: cek_senetler_portfoyTip_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "cek_senetler_portfoyTip_idx" ON public.cek_senetler USING btree ("portfoyTip");


--
-- Name: cek_senetler_tip_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX cek_senetler_tip_idx ON public.cek_senetler USING btree (tip);


--
-- Name: cek_senetler_vade_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX cek_senetler_vade_idx ON public.cek_senetler USING btree (vade);


--
-- Name: code_templates_module_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX code_templates_module_key ON public.code_templates USING btree (module);


--
-- Name: deleted_banka_havaleler_bankaHesabiId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "deleted_banka_havaleler_bankaHesabiId_idx" ON public.deleted_banka_havaleler USING btree ("bankaHesabiId");


--
-- Name: deleted_banka_havaleler_cariId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "deleted_banka_havaleler_cariId_idx" ON public.deleted_banka_havaleler USING btree ("cariId");


--
-- Name: deleted_banka_havaleler_deletedAt_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "deleted_banka_havaleler_deletedAt_idx" ON public.deleted_banka_havaleler USING btree ("deletedAt");


--
-- Name: deleted_banka_havaleler_originalId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "deleted_banka_havaleler_originalId_idx" ON public.deleted_banka_havaleler USING btree ("originalId");


--
-- Name: deleted_cek_senetler_cariId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "deleted_cek_senetler_cariId_idx" ON public.deleted_cek_senetler USING btree ("cariId");


--
-- Name: deleted_cek_senetler_deletedAt_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "deleted_cek_senetler_deletedAt_idx" ON public.deleted_cek_senetler USING btree ("deletedAt");


--
-- Name: deleted_cek_senetler_originalId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "deleted_cek_senetler_originalId_idx" ON public.deleted_cek_senetler USING btree ("originalId");


--
-- Name: depolar_depoAdi_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "depolar_depoAdi_key" ON public.depolar USING btree ("depoAdi");


--
-- Name: fatura_logs_faturaId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "fatura_logs_faturaId_idx" ON public.fatura_logs USING btree ("faturaId");


--
-- Name: fatura_logs_userId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "fatura_logs_userId_idx" ON public.fatura_logs USING btree ("userId");


--
-- Name: fatura_tahsilatlar_faturaId_tahsilatId_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "fatura_tahsilatlar_faturaId_tahsilatId_key" ON public.fatura_tahsilatlar USING btree ("faturaId", "tahsilatId");


--
-- Name: faturalar_faturaNo_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "faturalar_faturaNo_key" ON public.faturalar USING btree ("faturaNo");


--
-- Name: firma_kredi_karti_hareketler_kartId_tarih_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "firma_kredi_karti_hareketler_kartId_tarih_idx" ON public.firma_kredi_karti_hareketler USING btree ("kartId", tarih);


--
-- Name: firma_kredi_kartlari_kartKodu_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "firma_kredi_kartlari_kartKodu_key" ON public.firma_kredi_kartlari USING btree ("kartKodu");


--
-- Name: firma_kredi_kartlari_kasaId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "firma_kredi_kartlari_kasaId_idx" ON public.firma_kredi_kartlari USING btree ("kasaId");


--
-- Name: kasa_hareketler_cariId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "kasa_hareketler_cariId_idx" ON public.kasa_hareketler USING btree ("cariId");


--
-- Name: kasa_hareketler_kasaId_tarih_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "kasa_hareketler_kasaId_tarih_idx" ON public.kasa_hareketler USING btree ("kasaId", tarih);


--
-- Name: kasa_hareketler_transferEdildi_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "kasa_hareketler_transferEdildi_idx" ON public.kasa_hareketler USING btree ("transferEdildi");


--
-- Name: kasalar_aktif_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX kasalar_aktif_idx ON public.kasalar USING btree (aktif);


--
-- Name: kasalar_kasaKodu_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "kasalar_kasaKodu_key" ON public.kasalar USING btree ("kasaKodu");


--
-- Name: kasalar_kasaTipi_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "kasalar_kasaTipi_idx" ON public.kasalar USING btree ("kasaTipi");


--
-- Name: locations_barcode_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX locations_barcode_idx ON public.locations USING btree (barcode);


--
-- Name: locations_barcode_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX locations_barcode_key ON public.locations USING btree (barcode);


--
-- Name: locations_code_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX locations_code_idx ON public.locations USING btree (code);


--
-- Name: locations_code_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX locations_code_key ON public.locations USING btree (code);


--
-- Name: locations_warehouseId_code_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "locations_warehouseId_code_key" ON public.locations USING btree ("warehouseId", code);


--
-- Name: locations_warehouseId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "locations_warehouseId_idx" ON public.locations USING btree ("warehouseId");


--
-- Name: masraf_kategoriler_kategoriAdi_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "masraf_kategoriler_kategoriAdi_key" ON public.masraf_kategoriler USING btree ("kategoriAdi");


--
-- Name: personel_odemeler_personelId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "personel_odemeler_personelId_idx" ON public.personel_odemeler USING btree ("personelId");


--
-- Name: personel_odemeler_tarih_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX personel_odemeler_tarih_idx ON public.personel_odemeler USING btree (tarih);


--
-- Name: personel_odemeler_tip_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX personel_odemeler_tip_idx ON public.personel_odemeler USING btree (tip);


--
-- Name: personeller_aktif_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX personeller_aktif_idx ON public.personeller USING btree (aktif);


--
-- Name: personeller_departman_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX personeller_departman_idx ON public.personeller USING btree (departman);


--
-- Name: personeller_personelKodu_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "personeller_personelKodu_key" ON public.personeller USING btree ("personelKodu");


--
-- Name: personeller_tcKimlikNo_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "personeller_tcKimlikNo_key" ON public.personeller USING btree ("tcKimlikNo");


--
-- Name: price_cards_stok_id_type_created_at_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX price_cards_stok_id_type_created_at_idx ON public.price_cards USING btree (stok_id, type, created_at);


--
-- Name: product_barcodes_barcode_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX product_barcodes_barcode_idx ON public.product_barcodes USING btree (barcode);


--
-- Name: product_barcodes_barcode_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX product_barcodes_barcode_key ON public.product_barcodes USING btree (barcode);


--
-- Name: product_barcodes_productId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "product_barcodes_productId_idx" ON public.product_barcodes USING btree ("productId");


--
-- Name: product_location_stocks_locationId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "product_location_stocks_locationId_idx" ON public.product_location_stocks USING btree ("locationId");


--
-- Name: product_location_stocks_productId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "product_location_stocks_productId_idx" ON public.product_location_stocks USING btree ("productId");


--
-- Name: product_location_stocks_warehouseId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "product_location_stocks_warehouseId_idx" ON public.product_location_stocks USING btree ("warehouseId");


--
-- Name: product_location_stocks_warehouseId_locationId_productId_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "product_location_stocks_warehouseId_locationId_productId_key" ON public.product_location_stocks USING btree ("warehouseId", "locationId", "productId");


--
-- Name: raflar_depoId_rafKodu_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "raflar_depoId_rafKodu_key" ON public.raflar USING btree ("depoId", "rafKodu");


--
-- Name: sayim_kalemleri_locationId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "sayim_kalemleri_locationId_idx" ON public.sayim_kalemleri USING btree ("locationId");


--
-- Name: sayim_kalemleri_sayimId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "sayim_kalemleri_sayimId_idx" ON public.sayim_kalemleri USING btree ("sayimId");


--
-- Name: sayim_kalemleri_stokId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "sayim_kalemleri_stokId_idx" ON public.sayim_kalemleri USING btree ("stokId");


--
-- Name: sayimlar_sayimNo_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "sayimlar_sayimNo_key" ON public.sayimlar USING btree ("sayimNo");


--
-- Name: siparis_hazirliklar_locationId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "siparis_hazirliklar_locationId_idx" ON public.siparis_hazirliklar USING btree ("locationId");


--
-- Name: siparis_hazirliklar_siparisId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "siparis_hazirliklar_siparisId_idx" ON public.siparis_hazirliklar USING btree ("siparisId");


--
-- Name: siparis_hazirliklar_siparisKalemiId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "siparis_hazirliklar_siparisKalemiId_idx" ON public.siparis_hazirliklar USING btree ("siparisKalemiId");


--
-- Name: siparis_logs_siparisId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "siparis_logs_siparisId_idx" ON public.siparis_logs USING btree ("siparisId");


--
-- Name: siparis_logs_userId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "siparis_logs_userId_idx" ON public.siparis_logs USING btree ("userId");


--
-- Name: siparisler_siparisNo_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "siparisler_siparisNo_key" ON public.siparisler USING btree ("siparisNo");


--
-- Name: stock_cost_history_stok_id_computed_at_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX stock_cost_history_stok_id_computed_at_idx ON public.stock_cost_history USING btree (stok_id, computed_at);


--
-- Name: stock_moves_createdAt_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "stock_moves_createdAt_idx" ON public.stock_moves USING btree ("createdAt");


--
-- Name: stock_moves_fromWarehouseId_fromLocationId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "stock_moves_fromWarehouseId_fromLocationId_idx" ON public.stock_moves USING btree ("fromWarehouseId", "fromLocationId");


--
-- Name: stock_moves_moveType_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "stock_moves_moveType_idx" ON public.stock_moves USING btree ("moveType");


--
-- Name: stock_moves_productId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "stock_moves_productId_idx" ON public.stock_moves USING btree ("productId");


--
-- Name: stock_moves_refType_refId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "stock_moves_refType_refId_idx" ON public.stock_moves USING btree ("refType", "refId");


--
-- Name: stock_moves_toWarehouseId_toLocationId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "stock_moves_toWarehouseId_toLocationId_idx" ON public.stock_moves USING btree ("toWarehouseId", "toLocationId");


--
-- Name: stok_esdegers_stok1Id_stok2Id_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "stok_esdegers_stok1Id_stok2Id_key" ON public.stok_esdegers USING btree ("stok1Id", "stok2Id");


--
-- Name: stoklar_barkod_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX stoklar_barkod_key ON public.stoklar USING btree (barkod);


--
-- Name: stoklar_stokKodu_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "stoklar_stokKodu_key" ON public.stoklar USING btree ("stokKodu");


--
-- Name: teklif_logs_teklifId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "teklif_logs_teklifId_idx" ON public.teklif_logs USING btree ("teklifId");


--
-- Name: teklif_logs_userId_idx; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE INDEX "teklif_logs_userId_idx" ON public.teklif_logs USING btree ("userId");


--
-- Name: teklifler_teklifNo_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "teklifler_teklifNo_key" ON public.teklifler USING btree ("teklifNo");


--
-- Name: urun_raflar_stokId_rafId_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX "urun_raflar_stokId_rafId_key" ON public.urun_raflar USING btree ("stokId", "rafId");


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_username_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username);


--
-- Name: warehouses_code_key; Type: INDEX; Schema: public; Owner: yedekparca_user
--

CREATE UNIQUE INDEX warehouses_code_key ON public.warehouses USING btree (code);


--
-- Name: banka_havale_logs banka_havale_logs_bankaHavaleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havale_logs
    ADD CONSTRAINT "banka_havale_logs_bankaHavaleId_fkey" FOREIGN KEY ("bankaHavaleId") REFERENCES public.banka_havaleler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: banka_havale_logs banka_havale_logs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havale_logs
    ADD CONSTRAINT "banka_havale_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: banka_havaleler banka_havaleler_bankaHesabiId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havaleler
    ADD CONSTRAINT "banka_havaleler_bankaHesabiId_fkey" FOREIGN KEY ("bankaHesabiId") REFERENCES public.kasalar(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: banka_havaleler banka_havaleler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havaleler
    ADD CONSTRAINT "banka_havaleler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: banka_havaleler banka_havaleler_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havaleler
    ADD CONSTRAINT "banka_havaleler_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: banka_havaleler banka_havaleler_deletedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havaleler
    ADD CONSTRAINT "banka_havaleler_deletedBy_fkey" FOREIGN KEY ("deletedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: banka_havaleler banka_havaleler_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_havaleler
    ADD CONSTRAINT "banka_havaleler_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: banka_hesap_hareketler banka_hesap_hareketler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_hesap_hareketler
    ADD CONSTRAINT "banka_hesap_hareketler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: banka_hesap_hareketler banka_hesap_hareketler_hesapId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_hesap_hareketler
    ADD CONSTRAINT "banka_hesap_hareketler_hesapId_fkey" FOREIGN KEY ("hesapId") REFERENCES public.banka_hesaplari(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: banka_hesaplari banka_hesaplari_kasaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.banka_hesaplari
    ADD CONSTRAINT "banka_hesaplari_kasaId_fkey" FOREIGN KEY ("kasaId") REFERENCES public.kasalar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cari_hareketler cari_hareketler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cari_hareketler
    ADD CONSTRAINT "cari_hareketler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cek_senet_logs cek_senet_logs_cekSenetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senet_logs
    ADD CONSTRAINT "cek_senet_logs_cekSenetId_fkey" FOREIGN KEY ("cekSenetId") REFERENCES public.cek_senetler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cek_senet_logs cek_senet_logs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senet_logs
    ADD CONSTRAINT "cek_senet_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cek_senetler cek_senetler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senetler
    ADD CONSTRAINT "cek_senetler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: cek_senetler cek_senetler_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senetler
    ADD CONSTRAINT "cek_senetler_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cek_senetler cek_senetler_deletedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senetler
    ADD CONSTRAINT "cek_senetler_deletedBy_fkey" FOREIGN KEY ("deletedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cek_senetler cek_senetler_tahsilKasaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senetler
    ADD CONSTRAINT "cek_senetler_tahsilKasaId_fkey" FOREIGN KEY ("tahsilKasaId") REFERENCES public.kasalar(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cek_senetler cek_senetler_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.cek_senetler
    ADD CONSTRAINT "cek_senetler_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: deleted_banka_havaleler deleted_banka_havaleler_deletedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.deleted_banka_havaleler
    ADD CONSTRAINT "deleted_banka_havaleler_deletedBy_fkey" FOREIGN KEY ("deletedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: deleted_cek_senetler deleted_cek_senetler_deletedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.deleted_cek_senetler
    ADD CONSTRAINT "deleted_cek_senetler_deletedBy_fkey" FOREIGN KEY ("deletedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: fatura_kalemleri fatura_kalemleri_faturaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_kalemleri
    ADD CONSTRAINT "fatura_kalemleri_faturaId_fkey" FOREIGN KEY ("faturaId") REFERENCES public.faturalar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: fatura_kalemleri fatura_kalemleri_stokId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_kalemleri
    ADD CONSTRAINT "fatura_kalemleri_stokId_fkey" FOREIGN KEY ("stokId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: fatura_logs fatura_logs_faturaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_logs
    ADD CONSTRAINT "fatura_logs_faturaId_fkey" FOREIGN KEY ("faturaId") REFERENCES public.faturalar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: fatura_logs fatura_logs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_logs
    ADD CONSTRAINT "fatura_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: fatura_tahsilatlar fatura_tahsilatlar_faturaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_tahsilatlar
    ADD CONSTRAINT "fatura_tahsilatlar_faturaId_fkey" FOREIGN KEY ("faturaId") REFERENCES public.faturalar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: fatura_tahsilatlar fatura_tahsilatlar_tahsilatId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.fatura_tahsilatlar
    ADD CONSTRAINT "fatura_tahsilatlar_tahsilatId_fkey" FOREIGN KEY ("tahsilatId") REFERENCES public.tahsilatlar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: faturalar faturalar_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.faturalar
    ADD CONSTRAINT "faturalar_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: faturalar faturalar_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.faturalar
    ADD CONSTRAINT "faturalar_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: faturalar faturalar_deletedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.faturalar
    ADD CONSTRAINT "faturalar_deletedBy_fkey" FOREIGN KEY ("deletedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: faturalar faturalar_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.faturalar
    ADD CONSTRAINT "faturalar_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: firma_kredi_karti_hareketler firma_kredi_karti_hareketler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.firma_kredi_karti_hareketler
    ADD CONSTRAINT "firma_kredi_karti_hareketler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: firma_kredi_karti_hareketler firma_kredi_karti_hareketler_kartId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.firma_kredi_karti_hareketler
    ADD CONSTRAINT "firma_kredi_karti_hareketler_kartId_fkey" FOREIGN KEY ("kartId") REFERENCES public.firma_kredi_kartlari(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: firma_kredi_kartlari firma_kredi_kartlari_kasaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.firma_kredi_kartlari
    ADD CONSTRAINT "firma_kredi_kartlari_kasaId_fkey" FOREIGN KEY ("kasaId") REFERENCES public.kasalar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: kasa_hareketler kasa_hareketler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.kasa_hareketler
    ADD CONSTRAINT "kasa_hareketler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: kasa_hareketler kasa_hareketler_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.kasa_hareketler
    ADD CONSTRAINT "kasa_hareketler_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: kasa_hareketler kasa_hareketler_kasaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.kasa_hareketler
    ADD CONSTRAINT "kasa_hareketler_kasaId_fkey" FOREIGN KEY ("kasaId") REFERENCES public.kasalar(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: kasalar kasalar_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.kasalar
    ADD CONSTRAINT "kasalar_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: kasalar kasalar_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.kasalar
    ADD CONSTRAINT "kasalar_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: locations locations_warehouseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT "locations_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES public.warehouses(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: masraflar masraflar_kategoriId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.masraflar
    ADD CONSTRAINT "masraflar_kategoriId_fkey" FOREIGN KEY ("kategoriId") REFERENCES public.masraf_kategoriler(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: personel_odemeler personel_odemeler_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.personel_odemeler
    ADD CONSTRAINT "personel_odemeler_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: personel_odemeler personel_odemeler_kasaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.personel_odemeler
    ADD CONSTRAINT "personel_odemeler_kasaId_fkey" FOREIGN KEY ("kasaId") REFERENCES public.kasalar(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: personel_odemeler personel_odemeler_personelId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.personel_odemeler
    ADD CONSTRAINT "personel_odemeler_personelId_fkey" FOREIGN KEY ("personelId") REFERENCES public.personeller(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: personeller personeller_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.personeller
    ADD CONSTRAINT "personeller_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: personeller personeller_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.personeller
    ADD CONSTRAINT "personeller_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: price_cards price_cards_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.price_cards
    ADD CONSTRAINT price_cards_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: price_cards price_cards_stok_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.price_cards
    ADD CONSTRAINT price_cards_stok_id_fkey FOREIGN KEY (stok_id) REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: price_cards price_cards_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.price_cards
    ADD CONSTRAINT price_cards_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: product_barcodes product_barcodes_productId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.product_barcodes
    ADD CONSTRAINT "product_barcodes_productId_fkey" FOREIGN KEY ("productId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: product_location_stocks product_location_stocks_locationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.product_location_stocks
    ADD CONSTRAINT "product_location_stocks_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: product_location_stocks product_location_stocks_productId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.product_location_stocks
    ADD CONSTRAINT "product_location_stocks_productId_fkey" FOREIGN KEY ("productId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: product_location_stocks product_location_stocks_warehouseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.product_location_stocks
    ADD CONSTRAINT "product_location_stocks_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES public.warehouses(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: raflar raflar_depoId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.raflar
    ADD CONSTRAINT "raflar_depoId_fkey" FOREIGN KEY ("depoId") REFERENCES public.depolar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: sayim_kalemleri sayim_kalemleri_locationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayim_kalemleri
    ADD CONSTRAINT "sayim_kalemleri_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: sayim_kalemleri sayim_kalemleri_sayimId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayim_kalemleri
    ADD CONSTRAINT "sayim_kalemleri_sayimId_fkey" FOREIGN KEY ("sayimId") REFERENCES public.sayimlar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: sayim_kalemleri sayim_kalemleri_stokId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayim_kalemleri
    ADD CONSTRAINT "sayim_kalemleri_stokId_fkey" FOREIGN KEY ("stokId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: sayimlar sayimlar_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayimlar
    ADD CONSTRAINT "sayimlar_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: sayimlar sayimlar_onaylayanId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayimlar
    ADD CONSTRAINT "sayimlar_onaylayanId_fkey" FOREIGN KEY ("onaylayanId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: sayimlar sayimlar_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.sayimlar
    ADD CONSTRAINT "sayimlar_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: siparis_hazirliklar siparis_hazirliklar_hazirlayan_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_hazirliklar
    ADD CONSTRAINT siparis_hazirliklar_hazirlayan_fkey FOREIGN KEY (hazirlayan) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: siparis_hazirliklar siparis_hazirliklar_locationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_hazirliklar
    ADD CONSTRAINT "siparis_hazirliklar_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: siparis_hazirliklar siparis_hazirliklar_siparisId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_hazirliklar
    ADD CONSTRAINT "siparis_hazirliklar_siparisId_fkey" FOREIGN KEY ("siparisId") REFERENCES public.siparisler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: siparis_hazirliklar siparis_hazirliklar_siparisKalemiId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_hazirliklar
    ADD CONSTRAINT "siparis_hazirliklar_siparisKalemiId_fkey" FOREIGN KEY ("siparisKalemiId") REFERENCES public.siparis_kalemleri(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: siparis_kalemleri siparis_kalemleri_siparisId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_kalemleri
    ADD CONSTRAINT "siparis_kalemleri_siparisId_fkey" FOREIGN KEY ("siparisId") REFERENCES public.siparisler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: siparis_kalemleri siparis_kalemleri_stokId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_kalemleri
    ADD CONSTRAINT "siparis_kalemleri_stokId_fkey" FOREIGN KEY ("stokId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: siparis_logs siparis_logs_siparisId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_logs
    ADD CONSTRAINT "siparis_logs_siparisId_fkey" FOREIGN KEY ("siparisId") REFERENCES public.siparisler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: siparis_logs siparis_logs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparis_logs
    ADD CONSTRAINT "siparis_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: siparisler siparisler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparisler
    ADD CONSTRAINT "siparisler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: siparisler siparisler_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparisler
    ADD CONSTRAINT "siparisler_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: siparisler siparisler_deletedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparisler
    ADD CONSTRAINT "siparisler_deletedBy_fkey" FOREIGN KEY ("deletedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: siparisler siparisler_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.siparisler
    ADD CONSTRAINT "siparisler_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: stock_cost_history stock_cost_history_stok_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_cost_history
    ADD CONSTRAINT stock_cost_history_stok_id_fkey FOREIGN KEY (stok_id) REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: stock_moves stock_moves_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_moves
    ADD CONSTRAINT "stock_moves_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: stock_moves stock_moves_fromLocationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_moves
    ADD CONSTRAINT "stock_moves_fromLocationId_fkey" FOREIGN KEY ("fromLocationId") REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: stock_moves stock_moves_fromWarehouseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_moves
    ADD CONSTRAINT "stock_moves_fromWarehouseId_fkey" FOREIGN KEY ("fromWarehouseId") REFERENCES public.warehouses(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: stock_moves stock_moves_productId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_moves
    ADD CONSTRAINT "stock_moves_productId_fkey" FOREIGN KEY ("productId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: stock_moves stock_moves_toLocationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_moves
    ADD CONSTRAINT "stock_moves_toLocationId_fkey" FOREIGN KEY ("toLocationId") REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_moves stock_moves_toWarehouseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stock_moves
    ADD CONSTRAINT "stock_moves_toWarehouseId_fkey" FOREIGN KEY ("toWarehouseId") REFERENCES public.warehouses(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stok_esdegers stok_esdegers_stok1Id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stok_esdegers
    ADD CONSTRAINT "stok_esdegers_stok1Id_fkey" FOREIGN KEY ("stok1Id") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: stok_esdegers stok_esdegers_stok2Id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stok_esdegers
    ADD CONSTRAINT "stok_esdegers_stok2Id_fkey" FOREIGN KEY ("stok2Id") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: stok_hareketleri stok_hareketleri_stokId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stok_hareketleri
    ADD CONSTRAINT "stok_hareketleri_stokId_fkey" FOREIGN KEY ("stokId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: stoklar stoklar_esdegerGrupId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.stoklar
    ADD CONSTRAINT "stoklar_esdegerGrupId_fkey" FOREIGN KEY ("esdegerGrupId") REFERENCES public.esdeger_gruplar(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: tahsilatlar tahsilatlar_bankaHesapId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.tahsilatlar
    ADD CONSTRAINT "tahsilatlar_bankaHesapId_fkey" FOREIGN KEY ("bankaHesapId") REFERENCES public.banka_hesaplari(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: tahsilatlar tahsilatlar_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.tahsilatlar
    ADD CONSTRAINT "tahsilatlar_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: tahsilatlar tahsilatlar_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.tahsilatlar
    ADD CONSTRAINT "tahsilatlar_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: tahsilatlar tahsilatlar_faturaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.tahsilatlar
    ADD CONSTRAINT "tahsilatlar_faturaId_fkey" FOREIGN KEY ("faturaId") REFERENCES public.faturalar(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: tahsilatlar tahsilatlar_firmaKrediKartiId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.tahsilatlar
    ADD CONSTRAINT "tahsilatlar_firmaKrediKartiId_fkey" FOREIGN KEY ("firmaKrediKartiId") REFERENCES public.firma_kredi_kartlari(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: tahsilatlar tahsilatlar_kasaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.tahsilatlar
    ADD CONSTRAINT "tahsilatlar_kasaId_fkey" FOREIGN KEY ("kasaId") REFERENCES public.kasalar(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: teklif_kalemleri teklif_kalemleri_stokId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklif_kalemleri
    ADD CONSTRAINT "teklif_kalemleri_stokId_fkey" FOREIGN KEY ("stokId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: teklif_kalemleri teklif_kalemleri_teklifId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklif_kalemleri
    ADD CONSTRAINT "teklif_kalemleri_teklifId_fkey" FOREIGN KEY ("teklifId") REFERENCES public.teklifler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: teklif_logs teklif_logs_teklifId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklif_logs
    ADD CONSTRAINT "teklif_logs_teklifId_fkey" FOREIGN KEY ("teklifId") REFERENCES public.teklifler(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: teklif_logs teklif_logs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklif_logs
    ADD CONSTRAINT "teklif_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: teklifler teklifler_cariId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklifler
    ADD CONSTRAINT "teklifler_cariId_fkey" FOREIGN KEY ("cariId") REFERENCES public.cariler(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: teklifler teklifler_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklifler
    ADD CONSTRAINT "teklifler_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: teklifler teklifler_deletedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklifler
    ADD CONSTRAINT "teklifler_deletedBy_fkey" FOREIGN KEY ("deletedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: teklifler teklifler_siparisId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklifler
    ADD CONSTRAINT "teklifler_siparisId_fkey" FOREIGN KEY ("siparisId") REFERENCES public.siparisler(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: teklifler teklifler_updatedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.teklifler
    ADD CONSTRAINT "teklifler_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: urun_raflar urun_raflar_rafId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.urun_raflar
    ADD CONSTRAINT "urun_raflar_rafId_fkey" FOREIGN KEY ("rafId") REFERENCES public.raflar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: urun_raflar urun_raflar_stokId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yedekparca_user
--

ALTER TABLE ONLY public.urun_raflar
    ADD CONSTRAINT "urun_raflar_stokId_fkey" FOREIGN KEY ("stokId") REFERENCES public.stoklar(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: DATABASE yedekparca; Type: ACL; Schema: -; Owner: postgres
--

GRANT ALL ON DATABASE yedekparca TO yedekparca_user;


--
-- PostgreSQL database dump complete
--

\unrestrict ZvUAJgBCW7EUIHZf2bGhwyF1QvVrZk3irzACFvaRiJuBlXqRA2a2MIN2rXwcvlQ

