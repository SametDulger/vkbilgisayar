(() => {
  'use strict';

  const areas = {
    'baski-sarf': 'Baskı ve Doküman Teknolojileri',
    'bilgisayar-mobil': 'Bilgisayar ve Çalışma Teknolojileri',
    'ag-haberlesme': 'Ağ ve İletişim Çözümleri',
    'yazilim-veri': 'Yazılım ve Veri Altyapısı',
    'ofis-sunum': 'Ofis ve Görüntüleme Çözümleri',
    'guvenlik-satis': 'Güvenlik ve Satış Noktası Sistemleri',
  };

  const products = {
    'masaustu-bilgisayarlar': { area: 'bilgisayar-mobil', name: 'Masaüstü bilgisayarlar' },
    'dizustu-bilgisayarlar': { area: 'bilgisayar-mobil', name: 'Dizüstü bilgisayarlar' },
    'lazer-yazicilar': { area: 'baski-sarf', name: 'Lazer yazıcılar' },
    'orijinal-toner-kartus': { area: 'baski-sarf', name: 'Toner ve kartuş' },
    switch: { area: 'ag-haberlesme', name: 'Ağ anahtarları (Switch)' },
    ups: { area: 'ag-haberlesme', name: 'UPS' },
    'barkod-okuyucular': { area: 'guvenlik-satis', name: 'Barkod okuyucular' },
    'sunucu-donanimlari': { area: 'yazilim-veri', name: 'Sunucu donanımları' },
  };

  const params = new URLSearchParams(window.location.search);
  const productKeys = params.getAll('termek');
  const areaKeys = params.getAll('alan');
  if (productKeys.length + areaKeys.length !== 1) return;

  const productKey = productKeys[0];
  const product = Object.hasOwn(products, productKey) ? products[productKey] : null;
  const areaKey = product?.area ?? areaKeys[0];
  if (!Object.hasOwn(areas, areaKey)) return;

  const form = document.getElementById('quote-form');
  const group = form?.elements.namedItem('product_group');
  const productName = form?.elements.namedItem('product_name');
  const groupLabel = areas[areaKey];
  if (!group || !productName || !Array.from(group.options).some(option => option.value === groupLabel)) return;

  group.value = groupLabel;
  if (product) productName.value = product.name;
})();
