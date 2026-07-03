<p align="center">
  <br>
  <img src="https://github.com/kythia.png" alt="Kythia Suite Logo" width="150" />
  <br>
</p>

<h1 align="center">Kythia Suite</h1>

<p align="center">
  <strong>The Ultimate Tools Collection for Windows</strong><br>
  Blazingly fast, highly customizable, and beautifully designed native launcher for the Kythia Ecosystem.
</p>

<p align="center">
  <a href="https://github.com/kenndeclouv/kythia-suite/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License">
  </a>
  <a href="https://v2.tauri.app/">
    <img src="https://img.shields.io/badge/Tauri-v2-orange" alt="Tauri v2">
  </a>
  <a href="https://www.rust-lang.org/">
    <img src="https://img.shields.io/badge/Built_with-Rust-black?logo=rust" alt="Built with Rust">
  </a>
  <a href="https://react.dev/">
    <img src="https://img.shields.io/badge/UI-React-61DAFB?logo=react&logoColor=black" alt="React UI">
  </a>
</p>

---

## 🌟 What is Kythia Suite?

Kythia Suite is the central hub and application launcher for the entire Kythia app ecosystem. Built completely from the ground up using **[Tauri v2](https://v2.tauri.app/)**, **Rust**, and **React**, it acts as your personal "Mothership" to download, update, and manage all Kythia applications seamlessly.

### Core Principles
1. **Performance**: Minimal RAM consumption, auto-fetching releases via GitHub API without rate limits, and instant execution.
2. **Native Experience**: Deeply integrates with Windows Registry to dynamically detect installed apps, manage standalone MSI installers, and open processes natively through Rust.
3. **Gamified Developer Experience**: Earn Kythia coins, unlock achievements, and buy premium themes/badges from the shop just by keeping your developer tools running.

## 🚀 The Kythia Ecosystem

Kythia Suite provides one-click installations and automatic updates for the following tools:

- 📦 **[Kythia Workspace](https://github.com/kenndeclouv/kythia-workspace)**
  Your unified workspace manager. Quickly launch and orchestrate local development environments.
- 💾 **[Kythia Data](https://github.com/kenndeclouv/kythia-data)**
  A powerful data and database management client optimized for speed and productivity.
- 💻 **[Kythia Shell](https://github.com/kenndeclouv/kythia-shell)** *(Coming Soon)*
  A next-generation native terminal emulator built for power users.
- 📄 **[Kythia Convert](https://github.com/kenndeclouv/kythia-convert)** *(Coming Soon)*
  High-performance format conversion tools, handling heavy PDF and media transformations natively.

---

## 🛠️ Quick Start (For Developers)

### Prerequisites
- **Windows 10/11**
- [Bun](https://bun.sh/) (Fast all-in-one JavaScript runtime)
- [Rust](https://www.rust-lang.org/tools/install) (For compiling the Tauri core engine)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kenndeclouv/kythia-suite.git
   cd kythia-suite
   ```
2. **Install dependencies:**
   ```bash
   bun install
   ```
3. **Run in Development Mode:**
   ```bash
   bun tauri dev
   ```
4. **Build Production Installer:**
   ```bash
   bun run build:release
   ```

---

## 🏗️ Technical Architecture

Kythia Suite employs a unique "AppLauncher" component architecture. To add a new Kythia app to the suite, simply add:

```tsx
<AppLauncher 
  appId="kythia-app-id"
  repoOwner="kenndeclouv"
  repoName="kythia-app-repo"
  appName="Kythia App Name"
  bgImage="/your-banner.webp"
/>
```

The Rust backend (`app_manager.rs`) will dynamically handle fetching the latest MSI from GitHub, running the silent installer, verifying the Windows Registry keys, and launching the executable!

---

## 📜 License

Kythia Suite is proudly open-source and released under the [MIT License](./LICENSE).