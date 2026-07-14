# Diagram Sistem Tiket Konser Berbasis Blockchain

Berikut adalah kumpulan diagram UML (Use Case, Activity, dan Sequence Diagram) yang dapat Anda gunakan untuk keperluan penyusunan skripsi. Diagram ini menggambarkan alur logika dari aplikasi tiket konser yang telah kita buat.

---

## 1. Use Case Diagram

Diagram ini menunjukkan interaksi antara ketiga aktor (Organizer, User, dan Gate Staff) dengan fitur-fitur di dalam sistem.

```mermaid
flowchart LR
    %% Styling Aktor dan Use Case
    classDef actor fill:none,stroke:none,font-weight:bold;
    classDef usecase fill:#f9f9f9,stroke:#333,stroke-width:2px;

    %% Aktor
    O(["🧑‍💼 Organizer"]):::actor
    U(["👤 User"]):::actor
    GS(["👷 Gate Staff"]):::actor

    %% Batas Sistem
    subgraph Sistem Tiket Konser Blockchain
        direction TB
        CW([Connect Wallet]):::usecase
        
        ME([Membuat Event]):::usecase
        MngE([Mengelola Event]):::usecase
        
        LDE([Melihat Daftar Event]):::usecase
        BT([Membeli Tiket]):::usecase
        LTS([Melihat Tiket Saya]):::usecase
        
        VT([Melakukan Validasi Tiket]):::usecase
    end

    %% Hubungan Utama Aktor ke Use Case
    O --> ME
    O --> MngE

    U --> LDE
    U --> BT
    U --> LTS

    GS --> VT

    %% Hubungan Include (Syarat wajib Connect Wallet)
    ME -.->|<<include>>| CW
    MngE -.->|<<include>>| CW
    LDE -.->|<<include>>| CW
    BT -.->|<<include>>| CW
    LTS -.->|<<include>>| CW
    VT -.->|<<include>>| CW
```

### Penjelasan Aktor:
1. **Organizer**: Pihak yang melakukan *deploy* smart contract. Memiliki hak untuk membuat event, menentukan jumlah & harga tiket, mendaftarkan *Gate Staff*, serta mengaktifkan/menonaktifkan event.
2. **User**: Pengguna umum yang dapat melihat daftar konser, membeli tiket (maksimal 1 per event), dan melihat tiket NFT (Soulbound) yang mereka miliki.
3. **Gate Staff**: Petugas lapangan yang bertugas mengecek Token ID dari tiket pengguna dan melakukan validasi on-chain untuk mengubah status tiket menjadi *Used*.

---

## 2. Activity Diagram

Diagram aktivitas menggambarkan alur kerja langkah demi langkah untuk proses-proses utama dalam sistem.

### A. Activity Diagram: Membuat Event (Organizer)

```mermaid
flowchart TD
    classDef startEnd fill:#000,stroke:#000,stroke-width:2px,color:#fff,shape:circle;

    subgraph L_ORG [ORGANIZER]
        direction TB
        Start(( ))
        O1[Buka Halaman Buat Event]
        O2[Isi Form Event & Tiket]
        O3[Klik Buat Event]
        O4[Mengonfirmasi Transaksi]
        End(( ))
    end

    subgraph L_FE [SISTEM FRONTEND]
        direction TB
        F1[Memproses Input Form]
        F2[Membuat JSON Metadata]
        F3[Memanggil Fungsi createEvent]
        F4[Menampilkan Notifikasi Berhasil]
    end

    subgraph L_IPFS [PINATA IPFS]
        direction TB
        I1[Menerima & Menyimpan Gambar]
        I2[Menerima & Menyimpan Metadata]
    end

    subgraph L_WALLET [METAMASK WALLET]
        direction TB
        M1[Menampilkan Popup Konfirmasi Transaksi]
    end

    subgraph L_SC [SMART CONTRACT]
        direction TB
        S1[Menyimpan Data Event ke Blockchain]
        S2[Mengembalikan Transaction Hash]
    end

    Start --> O1
    O1 --> O2
    O2 --> O3
    O3 --> F1
    F1 --> I1
    I1 --> F2
    F2 --> I2
    I2 --> F3
    F3 --> M1
    M1 --> O4
    O4 --> S1
    S1 --> S2
    S2 --> F4
    F4 --> End

    class Start,End startEnd;
```

### B. Activity Diagram: Membeli Tiket (User)

```mermaid
flowchart TD
    classDef startEnd fill:#000,stroke:#000,stroke-width:2px,color:#fff,shape:circle;

    subgraph L_USER [USER]
        direction TB
        Start(( )) 
        U1[Melihat Daftar Konser]
        U2[Pilih Event & Tiket]
        U3[Klik Beli Tiket]
        U4[Mengonfirmasi Transaksi Beli]
        U5[User Melihat Tiket]
        End(( ))
    end

    subgraph L_FE [SISTEM FRONTEND]
        direction TB
        F1[Memanggil Fungsi buyTicket]
        F2[Menampilkan Tiket di Halaman Tiket Saya]
    end

    subgraph L_WALLET [METAMASK WALLET]
        direction TB
        M1[Menampilkan Popup Konfirmasi Transaksi]
    end

    subgraph L_SC [SMART CONTRACT]
        direction TB
        S1[Memvalidasi Syarat Pembelian]
        S2[Mint NFT Tiket ke Wallet User]
        S3[Menyimpan Status Tiket = Unused]
        S4[Mengembalikan Transaction Hash]
    end

    Start --> U1
    U1 --> U2
    U2 --> U3
    U3 --> F1
    F1 --> M1
    M1 --> U4
    U4 --> S1
    S1 --> S2
    S2 --> S3
    S3 --> S4
    S4 --> F2
    F2 --> U5
    U5 --> End

    class Start,End startEnd;
```

### C. Activity Diagram: Validasi Tiket (Gate Staff)

```mermaid
flowchart TD
    classDef startEnd fill:#000,stroke:#000,stroke-width:2px,color:#fff,shape:circle;

    subgraph L_GS [GATE STAFF]
        direction TB
        Start(( ))
        G1[Input Token ID Tiket]
        G2[Klik Cek Tiket]
        G3[Melihat Status Tiket]
        G4[Klik Validasi Tiket]
        G5[Mengonfirmasi Transaksi]
        End(( ))
    end

    subgraph L_FE [SISTEM FRONTEND]
        direction TB
        F1[Meminta Detail Tiket]
        F2[Menampilkan Detail & Status Tiket]
        F3[Memanggil Fungsi validateTicket]
        F4[Menampilkan Notifikasi Tiket Valid]
    end

    subgraph L_WALLET [METAMASK WALLET]
        direction TB
        M1[Menampilkan Popup Konfirmasi Transaksi]
    end

    subgraph L_SC [SMART CONTRACT]
        direction TB
        S1[Mengembalikan Data Tiket]
        S2[Mengubah Status Tiket Menjadi Used]
        S3[Mengembalikan Transaction Hash]
    end

    Start --> G1
    G1 --> G2
    G2 --> F1
    F1 --> S1
    S1 --> F2
    F2 --> G3
    G3 --> G4
    G4 --> F3
    F3 --> M1
    M1 --> G5
    G5 --> S2
    S2 --> S3
    S3 --> F4
    F4 --> End

    class Start,End startEnd;
```
---

## 3. Sequence Diagram

Diagram sekuensial menjelaskan urutan komunikasi antara User Interface (Frontend), Wallet (MetaMask), IPFS (Pinata), dan Blockchain (Smart Contract).

### A. Sequence Diagram: Proses Pembuatan Event (Organizer)

```mermaid
sequenceDiagram
    actor Organizer
    participant Frontend
    participant PinataIPFS as Pinata (IPFS)
    participant MetaMask
    participant SmartContract

    Organizer->>Frontend: Isi form & Upload File Gambar
    Organizer->>Frontend: Klik "Buat Event"
    
    %% Proses IPFS
    Frontend->>PinataIPFS: Upload file gambar
    PinataIPFS-->>Frontend: Return Image URI (ipfs://...)
    
    Frontend->>Frontend: Buat JSON Metadata (berisi Image URI)
    Frontend->>PinataIPFS: Upload JSON Metadata
    PinataIPFS-->>Frontend: Return Metadata URI (ipfs://...)
    
    %% Proses Blockchain
    Frontend->>MetaMask: Request transaksi createEvent()
    Note right of Frontend: Parameter: detail event, URI, & alamat Gate Staff
    MetaMask-->>Organizer: Tampilkan popup konfirmasi transaksi
    Organizer->>MetaMask: Klik Konfirmasi
    MetaMask->>SmartContract: createEvent(...)
    
    alt Caller adalah Organizer
        SmartContract->>SmartContract: Simpan data event
        SmartContract->>SmartContract: Daftarkan akses Gate Staff
        SmartContract-->>MetaMask: Transaksi Sukses
        MetaMask-->>Frontend: Return Receipt (Tx Hash)
        Frontend-->>Organizer: Tampilkan "Event Berhasil Dibuat"
    else Caller bukan Organizer
        SmartContract-->>MetaMask: Transaksi Revert
        MetaMask-->>Frontend: Return Error
        Frontend-->>Organizer: Tampilkan "Gagal Membuat Event"
    end
```

### B. Sequence Diagram: Proses Pembelian Tiket (User)

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant MetaMask
    participant SmartContract

    User->>Frontend: Buka detail event
    Frontend->>SmartContract: getAllEvents() & cari eventId
    SmartContract-->>Frontend: Return Data Event
    Frontend->>SmartContract: hasBoughtTicket(eventId, userAddress)
    SmartContract-->>Frontend: Return boolean (true/false)
    Frontend-->>User: Tampilkan detail event & tombol Beli
    
    User->>Frontend: Klik Beli Tiket
    Frontend->>MetaMask: Request transaksi (value = harga tiket)
    MetaMask-->>User: Tampilkan popup konfirmasi transaksi
    User->>MetaMask: Klik Konfirmasi
    MetaMask->>SmartContract: buyTicket(eventId)
    
    alt Event Aktif & Tiket Ada & Belum Beli
        SmartContract->>SmartContract: Mint NFT ke userAddress
        SmartContract->>SmartContract: Transfer ETH ke Organizer
        SmartContract->>SmartContract: Set isUsed = false
        SmartContract-->>MetaMask: Transaksi Sukses
        MetaMask-->>Frontend: Return Receipt (Tx Hash)
        Frontend-->>User: Tampilkan Pesan "Pembelian Berhasil"
    else Gagal Validasi (Sudah beli / Tiket habis)
        SmartContract-->>MetaMask: Transaksi Revert / Gagal
        MetaMask-->>Frontend: Return Error
        Frontend-->>User: Tampilkan Pesan "Gagal Membeli Tiket"
    end
```

### C. Sequence Diagram: Proses Validasi Tiket oleh Gate Staff

```mermaid
sequenceDiagram
    actor GateStaff
    participant Frontend
    participant MetaMask
    participant SmartContract

    GateStaff->>Frontend: Input Token ID & Klik Cek
    
    %% Proses Pengecekan
    Frontend->>SmartContract: ticketToEvent(tokenId) & ownerOf(tokenId)
    SmartContract-->>Frontend: Return Event ID & Owner
    Frontend->>SmartContract: getAllEvents()
    SmartContract-->>Frontend: Return Detail Event
    Frontend->>SmartContract: isGateStaffForEvent(eventId, staffAddress)
    SmartContract-->>Frontend: Return boolean (Akses Staff)
    Frontend-->>GateStaff: Tampilkan detail tiket, status, dan akses
    
    %% Proses Validasi
    alt Staff Punya Akses & Tiket Not Used
        GateStaff->>Frontend: Klik Validasi Tiket
        Frontend->>MetaMask: Request transaksi validasi
        MetaMask-->>GateStaff: Tampilkan popup konfirmasi
        GateStaff->>MetaMask: Klik Konfirmasi
        MetaMask->>SmartContract: validateTicket(tokenId)
        
        SmartContract->>SmartContract: Verifikasi ownership & status
        SmartContract->>SmartContract: isUsed[tokenId] = true
        SmartContract-->>MetaMask: Transaksi Sukses
        MetaMask-->>Frontend: Return Receipt
        Frontend-->>GateStaff: Tampilkan "Tiket Berhasil Divalidasi"
    end
```

---

## 4. Arsitektur Sistem (System Architecture)

Diagram ini menggambarkan arsitektur tingkat tinggi (*high-level architecture*) dari sistem *Decentralized Application* (DApp) yang dibangun. Diagram membagi komponen menjadi 4 lapisan utama: Pengguna, Frontend, Penyimpanan Off-Chain, dan Blockchain.

```mermaid
flowchart TD
    %% Definisikan warna dan style
    classDef actor fill:#f9f9f9,stroke:#333,stroke-width:2px;
    classDef frontend fill:#61dafb,stroke:#333,stroke-width:2px;
    classDef wallet fill:#f6851b,stroke:#333,stroke-width:2px;
    classDef storage fill:#36d7b7,stroke:#333,stroke-width:2px;
    classDef blockchain fill:#0052ff,stroke:#333,stroke-width:2px,color:#fff;

    %% Aktor Pengguna
    subgraph L_ACTOR [1. Lapisan Klien / Pengguna]
        direction LR
        O((Organizer))
        U((User))
        G((Gate Staff))
    end

    %% Frontend App
    subgraph L_FE [2. Lapisan Frontend DApp]
        direction TB
        React[Aplikasi Web React.js + Vite]
        Ethers[Ethers.js v6 Library]
        React --- Ethers
    end

    %% Web3 Wallet
    subgraph L_WALLET [3. Lapisan Wallet/Provider]
        MetaMask[MetaMask Wallet Extension]
    end

    %% Storage Off-chain
    subgraph L_STORAGE [4A. Lapisan Penyimpanan Off-Chain]
        IPFS[Pinata IPFS Node]
    end

    %% Blockchain Network
    subgraph L_BC [4B. Lapisan Jaringan Blockchain]
        direction TB
        Base[Base Sepolia Layer 2 Network]
        SC[Smart Contract ConcertTicket.sol]
        Base --- SC
    end

    %% Relasi antar komponen
    L_ACTOR <-->|Mengakses Web| React
    React -->|Upload Gambar & JSON Metadata| IPFS
    Ethers <-->|Request Koneksi & Tanda Tangan Transaksi| MetaMask
    MetaMask <-->|Menyampaikan Transaksi via RPC| Base

    %% Memberikan class ke node
    class O,U,G actor;
    class React,Ethers frontend;
    class MetaMask wallet;
    class IPFS storage;
    class Base,SC blockchain;
```
