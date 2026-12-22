/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "8e0d600d8543a86d63feb00bd77dcea8"
  }, {
    "url": "pwa-512x512.png",
    "revision": "841618819df469589e90f9941f063b61"
  }, {
    "url": "pwa-192x192.png",
    "revision": "aadab9ad87cda9e892fe320cc87333aa"
  }, {
    "url": "index.html",
    "revision": "8ef0c300d2ca6c7f65ef0d6486b8b6d0"
  }, {
    "url": "favicon.png",
    "revision": "64d77cbed453ff5fb6b413c7594ca160"
  }, {
    "url": "favicon.ico",
    "revision": "edc4c8172f3c079fc30faca568a80a11"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e8b4a98e6fcd88587b1d6ca3e87c1b5f"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/purify.es-BE41VYJF.js",
    "revision": null
  }, {
    "url": "assets/index.es-CGngQkoA.js",
    "revision": null
  }, {
    "url": "assets/index-BRH9nTi8.js",
    "revision": null
  }, {
    "url": "assets/index-5ylgkNje.css",
    "revision": null
  }, {
    "url": "assets/html2canvas-7X7ik9sI.js",
    "revision": null
  }, {
    "url": "assets/aistudio/image_1d9ae2a0-1_0e3e514e.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/file_00000000dc7482118cdc0d95fff3610b_85a1de6b.png",
    "revision": null
  }, {
    "url": "assets/aistudio/file_00000000b5dc8211bc1cbe36c3166593_928223ac.png",
    "revision": null
  }, {
    "url": "assets/aistudio/file_0000000037f482118f020036856ec7fe_b679e5d4.png",
    "revision": null
  }, {
    "url": "assets/aistudio/file_00000000353c821182f93cafd4393932_a0d4aedf.png",
    "revision": null
  }, {
    "url": "assets/aistudio/file_000000000b4c8211a0d01db8da216553_faf6faef.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261222_195141_Wa_i___808c88d0.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261222_195137_Wa_i___8f172335.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261219_235827_Chrome_a87e772b.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261219_235811_Chrome_3dfbe0bb.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261212_104417_Wa_i___df666426.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261212_102048_Chrome_67b621e0.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261212_102033_Chrome_400f00e6.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261212_095552_Package_installer_eadaef58.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261212_095549_Google_Play_Store_ad164f72.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261212_095544_Google_Play_Store_8c9e80d9.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261212_095536_Package_installer_042bb302.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261211_225137_Wa_i___fffb1198.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261211_223819_Chrome_3b7ee9b9.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261211_221143_Chrome_0a0ec2da.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261211_221139_Chrome_699bb642.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261211_220455_Chrome_5a6bba78.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261211_220446_Chrome_85b68ece.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261211_220431_Chrome_35c06c51.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e8b4a98e6fcd88587b1d6ca3e87c1b5f"
  }, {
    "url": "favicon.png",
    "revision": "64d77cbed453ff5fb6b413c7594ca160"
  }, {
    "url": "pwa-192x192.png",
    "revision": "aadab9ad87cda9e892fe320cc87333aa"
  }, {
    "url": "pwa-512x512.png",
    "revision": "841618819df469589e90f9941f063b61"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "8e0d600d8543a86d63feb00bd77dcea8"
  }, {
    "url": "manifest.webmanifest",
    "revision": "e4b5e46d86e302009940a22aa2ea85bd"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 12,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 12,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
