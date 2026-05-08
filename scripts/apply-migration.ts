import { readFileSync } from 'node:fs'
import { config } from 'dotenv'
import { resolve } from 'node:path'

function loadEnvironment() {
  config({ path: resolve(process.cwd(), '.env.local') })
  config({ path: resolve(process.cwd(), '.env') })
}

function displayMigrationInstructions() {
  loadEnvironment()
  const migrationPath = resolve(process.cwd(), 'supabase/migrations/0004_fix_stock_transactions.sql')
  const sql = readFileSync(migrationPath, 'utf8')

  console.log('\n' + '═'.repeat(80))
  console.log('🔧 FIX UNTUK ERROR: "Gagal menyimpan barang masuk/keluar"')
  console.log('═'.repeat(80) + '\n')

  console.log('📋 LANGKAH-LANGKAH (MANUAL STEPS):\n')

  console.log('1️⃣  Buka Supabase Dashboard:')
  console.log('    👉 https://app.supabase.com\n')

  console.log('2️⃣  Pilih Project: gudang-pro')
  console.log('    👉 Klik project dengan reference ID: aksxpzyveikmrifpxnko\n')

  console.log('3️⃣  Buka SQL Editor:')
  console.log('    👉 Dari sidebar kiri, klik "SQL Editor"\n')

  console.log('4️⃣  Buat Query Baru:')
  console.log('    👉 Klik tombol "+ New Query"\n')

  console.log('5️⃣  Copy dan Paste SQL Berikut:\n')
  console.log('┌' + '─'.repeat(78) + '┐')
  
  console.log(sql.split('\n').map(line => '│ ' + line.padEnd(76) + ' │').join('\n'))
  console.log('└' + '─'.repeat(78) + '┘\n')

  console.log('6️⃣  Jalankan Query:')
  console.log('    👉 Klik tombol "Run" atau tekan Ctrl+Enter\n')

  console.log('7️⃣  Verifikasi:')
  console.log('    👉 Tunggu sampai muncul pesan "Successfully executed"')
  console.log('    👉 Coba simpan barang masuk dan barang keluar lagi\n')

  console.log('✅ SELESAI!')
  console.log('   Transaksi barang masuk dan keluar seharusnya sudah berfungsi.\n')

  console.log('═'.repeat(80) + '\n')
}

displayMigrationInstructions()
