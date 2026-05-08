export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole = 'super_admin' | 'admin_gudang' | 'staff_gudang' | 'viewer';
export type ProfileStatus = 'active' | 'inactive';
export type ProductStatus = 'tersedia' | 'stok_menipis' | 'habis';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          nama_lengkap: string;
          email: string;
          role: UserRole;
          avatar_url: string | null;
          status: ProfileStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nama_lengkap: string;
          email: string;
          role?: UserRole;
          avatar_url?: string | null;
          status?: ProfileStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          nama_kategori: string;
          deskripsi: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nama_kategori: string;
          deskripsi?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
        Relationships: [];
      };
      suppliers: {
        Row: {
          id: string;
          nama_supplier: string;
          nama_kontak: string | null;
          email: string | null;
          telepon: string | null;
          alamat: string | null;
          catatan: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nama_supplier: string;
          nama_kontak?: string | null;
          email?: string | null;
          telepon?: string | null;
          alamat?: string | null;
          catatan?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['suppliers']['Insert']>;
        Relationships: [];
      };
      customers: {
        Row: {
          id: string;
          nama_customer: string;
          email: string | null;
          telepon: string | null;
          alamat: string | null;
          catatan: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nama_customer: string;
          email?: string | null;
          telepon?: string | null;
          alamat?: string | null;
          catatan?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['customers']['Insert']>;
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          kode_barang: string;
          nama_barang: string;
          kategori_id: string | null;
          supplier_id: string | null;
          satuan: string | null;
          stok: number;
          stok_minimum: number;
          harga_beli: number;
          harga_jual: number;
          lokasi_rak: string | null;
          deskripsi: string | null;
          gambar_url: string | null;
          status: ProductStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          kode_barang?: string;
          nama_barang: string;
          kategori_id?: string | null;
          supplier_id?: string | null;
          satuan?: string | null;
          stok?: number;
          stok_minimum?: number;
          harga_beli?: number;
          harga_jual?: number;
          lokasi_rak?: string | null;
          deskripsi?: string | null;
          gambar_url?: string | null;
          status?: ProductStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['products']['Insert']>;
        Relationships: [];
      };
      stock_in: {
        Row: {
          id: string;
          nomor_transaksi: string;
          barang_id: string | null;
          supplier_id: string | null;
          jumlah: number;
          harga_beli: number;
          total_harga: number;
          tanggal_masuk: string;
          catatan: string | null;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          nomor_transaksi?: string;
          barang_id?: string | null;
          supplier_id?: string | null;
          jumlah: number;
          harga_beli?: number;
          total_harga?: number;
          tanggal_masuk: string;
          catatan?: string | null;
          user_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['stock_in']['Insert']>;
        Relationships: [];
      };
      stock_out: {
        Row: {
          id: string;
          nomor_transaksi: string;
          barang_id: string | null;
          customer_id: string | null;
          jumlah: number;
          tanggal_keluar: string;
          keperluan: string | null;
          catatan: string | null;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          nomor_transaksi?: string;
          barang_id?: string | null;
          customer_id?: string | null;
          jumlah: number;
          tanggal_keluar: string;
          keperluan?: string | null;
          catatan?: string | null;
          user_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['stock_out']['Insert']>;
        Relationships: [];
      };
      stock_opname: {
        Row: {
          id: string;
          barang_id: string | null;
          stok_sistem: number;
          stok_fisik: number;
          selisih: number;
          catatan: string | null;
          tanggal_opname: string;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          barang_id?: string | null;
          stok_sistem: number;
          stok_fisik: number;
          selisih: number;
          catatan?: string | null;
          tanggal_opname: string;
          user_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['stock_opname']['Insert']>;
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: string;
          user_id: string | null;
          aktivitas: string;
          tabel: string | null;
          data_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          aktivitas: string;
          tabel?: string | null;
          data_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['activity_logs']['Insert']>;
        Relationships: [];
      };
      app_settings: {
        Row: {
          id: string;
          nama_aplikasi: string | null;
          nama_perusahaan: string | null;
          logo_url: string | null;
          alamat: string | null;
          email: string | null;
          telepon: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nama_aplikasi?: string | null;
          nama_perusahaan?: string | null;
          logo_url?: string | null;
          alamat?: string | null;
          email?: string | null;
          telepon?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['app_settings']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      generate_product_code: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_stock_in_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_stock_out_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      get_user_role: {
        Args: { uid?: string };
        Returns: UserRole;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Supplier = Database['public']['Tables']['suppliers']['Row'];
export type Customer = Database['public']['Tables']['customers']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type StockIn = Database['public']['Tables']['stock_in']['Row'];
export type StockOut = Database['public']['Tables']['stock_out']['Row'];
export type StockOpname = Database['public']['Tables']['stock_opname']['Row'];
export type ActivityLog = Database['public']['Tables']['activity_logs']['Row'];
export type AppSetting = Database['public']['Tables']['app_settings']['Row'];

export type ProductWithRelations = Product & {
  categories?: Pick<Category, 'id' | 'nama_kategori'> | null;
  suppliers?: Pick<Supplier, 'id' | 'nama_supplier'> | null;
};

export type StockInWithRelations = StockIn & {
  products?: Pick<Product, 'id' | 'kode_barang' | 'nama_barang' | 'satuan'> | null;
  suppliers?: Pick<Supplier, 'id' | 'nama_supplier'> | null;
  profiles?: Pick<Profile, 'id' | 'nama_lengkap' | 'email'> | null;
};

export type StockOutWithRelations = StockOut & {
  products?: Pick<Product, 'id' | 'kode_barang' | 'nama_barang' | 'satuan'> | null;
  customers?: Pick<Customer, 'id' | 'nama_customer'> | null;
  profiles?: Pick<Profile, 'id' | 'nama_lengkap' | 'email'> | null;
};

export type StockOpnameWithRelations = StockOpname & {
  products?: Pick<Product, 'id' | 'kode_barang' | 'nama_barang' | 'satuan'> | null;
  profiles?: Pick<Profile, 'id' | 'nama_lengkap' | 'email'> | null;
};
