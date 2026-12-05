# GP POINTER Kurulum (kapıda ödeme sürümü)
1. **GitHub + Netlify:** klasörü GitHub'a yükleyin, Netlify'da Import from Git ile bağlayın (sürükle-bırak yüklemede fonksiyonlar ve görsel depolama çalışmaz).
2. **Google Sheets:** özel bir tablo > Uzantılar > Apps Script > `apps-script.gs` içeriğini yapıştırın. Betik Özellikleri'ne `API_SECRET` ekleyin (uzun rastgele şifre). Dağıt > Yeni dağıtım > Web uygulaması: Çalıştıran "Ben", Erişim "Herkes". `/exec` adresini kopyalayın. **Önemli:** önceki sürümü kurduysanız Apps Script kodunu güncelleyip yeniden dağıtın (Dağıtımı yönet > Düzenle > Yeni sürüm).
3. **Netlify > Site settings > Environment variables:** `GOOGLE_APPS_SCRIPT_URL`, `GOOGLE_API_SECRET` (API_SECRET ile aynı), `ADMIN_PASSWORD` (en az 8 karakter). PayTR değişkenlerine (`PAYTR_*`, `SITE_URL`) artık gerek yok; varsa silebilirsiniz. Değişkenlerden sonra siteyi yeniden deploy edin.
4. **Yönetim:** siteadresi/admin.html > ADMIN_PASSWORD ile giriş > fiyat, yazı, yasal metin, Pixel ID, satıcı bilgisi ve görseller (en fazla 6, göz ile aç/kapat) > KAYDET.
5. **Test:** gerçek bir test siparişi verip tabloya "Teyit Bekliyor / Kapıda Ödeme" olarak düştüğünü, aynı siparişin ikinci kez yazılmadığını, çerez reddedilince Pixel'in yüklenmediğini ve Pixel Helper'da PageView/ViewContent/Lead olaylarını kontrol edin.

