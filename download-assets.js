// Run once from this folder:  node download-assets.js   (Node 18+)
// The Figma asset links are temporary (refreshed Dec 10, 2026, valid about 7 days). Run this soon.
const fs = require('fs'), path = require('path');
const BASES = [
  'bd0a332a-8801-46cf-b5c0-1275c79f9619', 'a418302d-3a48-483c-9ad6-277cdd10ad25', 'df0e581d-4364-4785-b53c-17b85312bc84',
  '5d99d715-dfe7-488b-8758-be275c435882', 'fa0e66ac-8d13-4bc0-a8c2-d8a1d98e4ce9', '9cb25dca-a54b-4cda-9136-af72b0aea73b', '783102fd-b14d-4ce3-820f-25c1c459a3d8', 'bf77bcac-e13d-499d-a5cd-d9f1d89878a4',
  'd67c001e-2491-4535-9038-d7566e8375d7', '75e9bea1-d1d9-4777-9930-9bc37001779b', '98209035-c490-4850-98f2-47e9149c55b6',
  '5075dc1b-41e2-4a7d-8e2e-e8b556f59fe5'
].map(x => 'https://www.figma.com/api/mcp/asset/' + x + '/');
const files = {
  'image2.png': '1e5d7bdcdf1c4e94.png', 'image3.png': 'a6027ece27fdd900.png', 'image.png': 'd628371cb339251f.png',
  'image1.png': 'aa9a4594ac74dbdf.png', 'image4.png': '256a16a76ee60c06.png', 'image5.png': '07f0f4bdd4cffaf3.png',
  'image6.png': 'a831a7acf0014c99.png', 'image7.png': 'ce8445e38d4363da.png', 'image8.png': '3397275f793bd096.png',
  'image9.png': '8895d7c32bd5c39d.png', 'image10.png': '11b9c8be3df8d893.png', 'image11.png': '43cc6f15ca3fa100.png',
  'image12.png': '17e61034902383ea.png', 'images.png': 'c2b1cd62abc00226.png', 'images1.png': '318618534ef281f2.png',
  'images2.png': '6a233caa726402ff.png', 'images3.png': 'ac6e3e58f9a48a3f.png', 'images4.png': '6108687a35ccde94.png',
  'images5.png': 'd907eee765c10b88.png', 'image13.png': 'd5ce73a047ebb9b7.png', 'image14.png': '3bc4ddac9ae30ea7.png',
  'image15.png': '5bf89eacf91438f3.png', 'logo.png': '7442233a39e7798d.png', 'logo1.png': '923d142dc0b7db78.png',
  'logo2.png': 'dc6bc10aac1e35af.png', 'logo3.png': '198d66e649e919ac.png', 'logo4.png': '77dc81749ca06bf8.png',
  'image16.png': '1c0805ffc60b5e5a.png', 'color.png': '705d7d9930f7093a.png', 'image17.png': '4c98eba0790db8a9.png',
  'image19.png': '469df9e69edb7231.png',
  'stars2.svg': '764c9d9872d07ae0.svg', 'arrow.svg': '149331a688a442d6.svg', 'arrow1.svg': '376ccc5e41b1fe82.svg',
  'icon.svg': '55148b091630ee0a.svg', 'icon1.svg': '94d46ea2c5000d8d.svg', 'vector.svg': '124fd5bee18664ed.svg',
  'icon3.svg': '9f9cc6885cae41b7.svg', 'bg.svg': '398c0f413318e258.svg', 'bg1.svg': 'c1e4bd04df8a22cd.svg',
  'point.svg': '27eb9ca516319431.svg', 'point1.svg': '3443c003fa278e1a.svg', 'scroll.svg': 'a2bcbad02e8ac8fd.svg',
  'shop1.png': 'd5dd9ea71b790807.png', 'shop2.png': 'a549706aebfd696c.png', 'shop3.png': '4100590a7290007b.png',
  'shop4.png': 'bf0166b1264a8a0e.png', 'shop5.png': '3c5ac5d9d6432ac1.png', 'shop6.png': 'f30cdfeba3724232.png',
  'shop7.png': '45439cb7e3f2f76c.png', 'shop8.png': '1059d3a60f3ca331.png', 'shop9.png': 'f6f13f7c74f3cc91.png',
  'swatch.png': 'a88e8385339cd1ca.png', 'chevron.svg': '30a6638d34e70d89.svg', 's-search.svg': '2030ea0c77c09e55.svg',
  's-user.svg': 'e04268dcbb342217.svg', 's-heart.svg': '59b2af8ac33d40fc.svg', 's-bag.svg': '9990c1559750d983.svg',
  's-bc.svg': '60c181d89fd6fdb1.svg', 'v1.svg': 'e2ade18c6423809e.svg', 'v2.svg': '6e4d5a6c28a8d0f6.svg',
  'v3.svg': 'fddfe10a3bfe861c.svg', 'v4.svg': '09d5f3b5c11ef756.svg', 'v5.svg': '27e8fe453f6b9803.svg',
  'pd1.png': '22c93165b7a58aec.png', 'pd3.png': 'bae7ad00ae9ea770.png', 'pd4.png': 'b987dc788bcfb075.png',
  'pd5.png': 'db66881887858140.png', 'pd6.png': '6ec7ffb18147e35c.png', 'pd7.png': '7faaeaae58b457c2.png', 'pay.png': 'c76c668ad1395df7.png',
  'p-heart.svg': 'ff103b0b292a2b23.svg', 'star.svg': '73afede82fb00152.svg', 'star0.svg': '51b233c3267b52a5.svg',
  'p-eye.svg': 'dc9787985fa5ac36.svg', 'p-minus.svg': '45781b0d2b390293.svg', 'p-plus.svg': 'b78fae4f66b0771e.svg',
  'p-cmp.svg': '9c9d5f49a919ce6d.svg', 'p-ask.svg': '5da8423263879f4c.svg', 'p-share.svg': 'c49e0b43759da0e4.svg',
  'p-del.svg': 'dddbf426e8821a06.svg', 'p-ret.svg': '9bbf13b1a60cc24e.svg', 'cancel.svg': 'ccaea27d639afaee.svg', 'lock.svg': 'da71362ec4de070e.svg', 'google.png': 'a596071c572ffce7.png', 'gmail.png': '772e61ef6fbeb3f6.png', 'auth-art.png': '8e4533b7e0cf1f00.png', 'auth-signup.png': '9e8712c00e572bee.png', 'sel.svg': '994f3a916c8afb99.svg'
};
(async () => {
  fs.mkdirSync('assets', { recursive: true });
  let failed = 0;
  for (const [name, remote] of Object.entries(files)) {
    if (fs.existsSync(path.join('assets', name))) { console.log('skip', name); continue; }
    try {
      let res;
      for (const b of BASES) { try { res = await fetch(b + remote, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (res.ok) break; } catch (e) { } }
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'network'));
      fs.writeFileSync(path.join('assets', name), Buffer.from(await res.arrayBuffer()));
      console.log('ok', name);
    } catch (e) { failed++; console.log('FAILED', name, e.message); }
  }
  if (failed) { console.log(failed + ' image(s) failed. The Figma links may have expired.'); process.exit(1); }
})();
