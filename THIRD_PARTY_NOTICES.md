# Third-party notices / Composants tiers

Amplio Whiteboard is licensed under AGPL-3.0-or-later (see `LICENSE`). The teaching content is licensed under CC BY-SA 4.0 (see `CONTENT-LICENSE`).

This file lists the third-party components shipped in `dist/`, with the licence file that applies to each one. Licence and copyright lines were checked by reading the files listed below.

## Components

| Composant | Version | Emplacement | Licence | Fichier de licence |
|---|---|---|---|---|
| KaTeX (rendering of formulas) | 0.16.33 | `dist/engine/katex/` (fonts in `dist/engine/katex/fonts/`) | MIT. Copyright (c) 2013-2020 Khan Academy and other contributors. The KaTeX fonts ship in the KaTeX package under the same licence. | `dist/engine/katex/LICENSE.txt` |
| PDF.js | 5.6.205 | `dist/pdf/pdf.min.mjs`, `dist/pdf/pdf.worker.min.mjs` | Apache License 2.0. Copyright 2024 Mozilla Foundation (licence notice at the top of `pdf.min.mjs`). | `dist/pdf/LICENSE.txt` |
| PDF.js CMaps | as PDF.js | `dist/pdf/cmaps/` | Adobe licence (BSD-style, redistribution conditions). Copyright 1990-2009 Adobe Systems Incorporated; redistributions keep the copyright notice and the conditions. | `dist/pdf/cmaps/LICENSE` |
| PDF.js standard fonts (Foxit) | as PDF.js | `dist/pdf/standard_fonts/Foxit*.pfb` | BSD-style licence. Copyright 2014 PDFium Authors. | `dist/pdf/standard_fonts/LICENSE_FOXIT` |
| PDF.js standard fonts (Liberation, Arimo, Tinos, Cousine) | as PDF.js | `dist/pdf/standard_fonts/` | SIL Open Font License 1.1. Copyright 2010 Google Corporation (Arimo, Tinos, Cousine); copyright 2012 Red Hat, Inc. (Liberation). | `dist/pdf/standard_fonts/LICENSE_LIBERATION` |
| PDFium JBIG2 decoder (WebAssembly) | as PDF.js | `dist/pdf/wasm/jbig2.wasm` | Apache License 2.0. Copyright 2014 PDFium Authors. | `dist/pdf/wasm/LICENSE_JBIG2` |
| PDF.js JBIG2 glue code | as PDF.js | `dist/pdf/wasm/` | Apache License 2.0. Copyright 2026 Mozilla Foundation. | `dist/pdf/wasm/LICENSE_PDFJS_JBIG2` |
| OpenJPEG (WebAssembly) | as PDF.js | `dist/pdf/wasm/openjpeg.wasm`, `openjpeg_nowasm_fallback.js` | BSD 2-clause. Copyright (c) 2002-2014 Universite catholique de Louvain (UCL) and others. | `dist/pdf/wasm/LICENSE_OPENJPEG` |
| PDF.js OpenJPEG glue code | as PDF.js | `dist/pdf/wasm/` | BSD 2-clause. Copyright (c) 2024, Mozilla Foundation. | `dist/pdf/wasm/LICENSE_PDFJS_OPENJPEG` |
| qcms (colour management, WebAssembly) | as PDF.js | `dist/pdf/wasm/qcms_bg.wasm` | MIT. Copyright (C) 2009-2024 Mozilla Corporation; (C) 1998-2007 Marti Maria. | `dist/pdf/wasm/LICENSE_QCMS` |
| PDF.js qcms glue code | as PDF.js | `dist/pdf/wasm/` | BSD-style licence. Copyright (c) 2025 Mozilla Foundation. | `dist/pdf/wasm/LICENSE_PDFJS_QCMS` |
| ONNX Runtime Web | 1.24.2 | `dist/engine/ort.wasm.min.mjs`, `dist/engine/ort-wasm-simd-threaded.mjs`, `dist/engine/ort-wasm-simd-threaded.wasm` | MIT. Copyright (c) Microsoft Corporation. The `.wasm` file is not stored in the Git repository: `node tools/modele.cjs` downloads it unchanged from the npm package `onnxruntime-web@1.24.2` and checks its SHA-256 (`tools/modele.json`). | `dist/engine/ONNX-LICENSE.txt` |
| ONNX Runtime and other bundled notices | as above | `dist/engine/` | Notices list further components (Intel MKL, protobuf, zlib, Eigen under MPL-2.0, pybind11, ONNX and oneDNN under Apache 2.0). The full notices are shipped unchanged with the runtime. | `dist/engine/ThirdPartyNotices.txt` |
| ink-on | 0.1.0 | `dist/engine/core.js`, `dist/engine/chunks/` (adapted for Amplio Whiteboard) | Apache License 2.0. Copyright 2025 kimseungdae. The adapted file starts with a notice of the Amplio Whiteboard changes (local ONNX Runtime, one WebAssembly thread, canvas in the worker, a missing model file reported instead of cached). | `dist/engine/ink-on-LICENSE.txt` |
| Caveat (font) | 2.000 | `dist/Caveat_400Regular.ttf`, `dist/Caveat_700Bold.ttf` | SIL Open Font License 1.1. Copyright 2014 The Caveat Project Authors. | `dist/caveat-OFL.txt` |
| DM Sans (font) | 4.004 | `dist/DMSans_400Regular.ttf`, `dist/DMSans_700Bold.ttf` | SIL Open Font License 1.1. Copyright 2014 The DM Sans Project Authors. | `dist/dm-sans-OFL.txt` |
| Handwriting recognition model (CoMER architecture, INT8 weights published by ink-on) | ink-on 0.1.0 | `dist/engine/encoder_int8.onnx`, `dist/engine/decoder_int8.onnx`, `dist/engine/vocab.json` | Redistributed unchanged as published in the releases of https://github.com/kimseungdae/ink-on (Apache-2.0 project, copyright 2025 kimseungdae). Neither ink-on nor the original CoMER repository (https://github.com/Green-Wood/CoMER, ECCV 2022, trained on CROHME) states a separate licence for these weights. Rights holders who object can open an issue: the files will be removed. **Not stored in the Git repository**: `node tools/modele.cjs` downloads them from the ink-on release and checks their SHA-256 (`tools/modele.json`). They are only bundled in the built installers and archives, so the source tree contains no file whose licence is undeclared. | `dist/engine/ink-on-LICENSE.txt` |

## Desktop app

The desktop installers bundle Electron (MIT licence, Copyright (c) Electron contributors and GitHub Inc.) and Chromium (BSD-style licence and the third-party licences listed in `LICENSES.chromium.html`, shipped next to the program by Electron). They are built with electron-builder (MIT) and are not part of the source tree.

## Contenus de référence

- **French curricula (programmes de mathématiques).** Source: Bulletin officiel and Éduscol, ministère de l'Éducation nationale. Reuse with the source credited.
- **Common Core State Standards.** © Copyright 2010 National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved.
- **AP (Advanced Placement).** "AP is a registered trademark of the College Board, which is not affiliated with, and does not endorse, this project." Only summaries written for Amplio Whiteboard are included, not official texts.

## Marques

Zoom, GeoGebra, XP-Pen, Wacom, Huion and Apple Pencil are named only to describe compatibility or similar behaviour. Their owners are not affiliated with, and do not endorse, this project. No link or partnership is implied.
