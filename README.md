# Drive Resim Adı Kopyala ve Google Docs numaraları

**Güncel sürüm [v0.4.0 (ZIP)](https://github.com/metinciris/docsresim/archive/6caaf85b378dc5d6ad50b86b8fa409df030ba70f.zip)**

30 Aralık 2026’da Google Docs’ta imlecin bulunduğu yere numaralı satır ekleme özelliğinin çalıştığı kullanıcı tarafından doğrulandı.

## Google Docs

Düzenlenebilir bir belgede imleci yerleştirin. Yardım’ın sağındaki **2  3  4  5  6** düğmelerinden birini veya **Daha ▾** içinden 7–15 arasında bir sayı seçin. Örneğin **3** şu düz metni ekler.

```text
1-
2-
3-
```

Her tıklamada sıralama 1’den başlar. Her kısa çizgiden sonra bir boşluk vardır. Yapıştırma seçili metnin yerini alabilir. Docs otomatik yapıştırmayı kabul etmezse eklenti satırları panoya kopyalamayı dener ve Ctrl+V ile eklemek için bildirim gösterir.

## Google Drive

Google Drive'da bir resim açıkken sayfanın en üstünde ortada bir düğme gösterir: **⧉ 34001 kopyala**. Tıklayınca dosyanın uzantısız adı panoya kopyalanır (`34001.avif` → `34001`). Yeniden adlandır penceresini açıp Ctrl+C yapmaya gerek kalmaz.

- Desteklenen resimler: avif, jpg/jpeg, png, webp, gif, heic/heif, bmp, tif/tiff, svg, jxl.
- Resim açık değilken düğme görünmez.
- Eklenti belge içeriğini bir sunucuya göndermez. Drive'daki dosyaları değiştirmez.

## Kurulum

1. Bu depoyu indirin ya da klonlayın.
2. Chrome'da `chrome://extensions` sayfasını açın ve **Geliştirici modu**nu etkinleştirin.
3. **Paketlenmemiş öğe yükle** ile bu klasörü seçin.
4. Drive ve Docs sekmelerini yenileyin.

Önceki sürüm kuruluysa aynı klasördeki dosyaları güncelleyin, chrome://extensions üzerinden eklentiyi yeniden yükleyin ve açık belgeyi yenileyin.

Google Drive veya Docs'un sayfa yapısı değişirse eklentinin güncellenmesi gerekebilir.

Bu proje Google ile bağlantılı değildir. Google Drive, Google LLC'nin ticari markasıdır.

## Lisans

[MIT](LICENSE)
