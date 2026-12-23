// All site content lives here. Edit text, add images or add a new look, then run `npm run build`.
export const me = {
  name: 'Neaz Mohammed Hamim', role: '3D Fashion Designer', email: 'neaz8142@gmail.com', phone: '+880 1606-098860',
  linkedin: 'https://linkedin.com/in/neazhamim', place: 'Tongi, Gazipur, Bangladesh', cv: '/Neaz-Hamim-CV.pdf',
  whatsapp: 'Hi Neaz, I saw your portfolio and would like to talk about a 3D garment project.', // message that is already typed when WhatsApp opens
};
// img: [file in public/img, caption, width/height ratio]
const P = 6 / 7, T = 4 / 5;
export const looks = [
  { slug: 'satin-slip-gown', word: 'Satin', name: 'Satin slip gown', cat: 'Eveningwear', bg: '#f1c8c4', text: 'Bias-cut slip gown with a cross-strap back. Liquid satin shine and fluid drape.', focus: ['Fabric simulation', 'Sheen', 'Fit'], cuts: ['slip-front', 'slip-turn', 'slip-side', 'slip-back'],
    img: [['slip-front', 'Front', T], ['slip-turn', 'Three-quarter', T], ['slip-side', 'Side', T], ['slip-back', 'Back, cross straps', T]] },
  { slug: 'dragon-qipao', word: 'Qipao', name: 'Dragon qipao set', cat: 'Eveningwear', bg: '#d9c9a6', text: 'Dragon-print qipao with side slits, styled over fitted leggings. Print scale and placement controlled across panels.', focus: ['Print placement', 'Layering'], cuts: ['qipao-front', 'qipao-turn', 'qipao-side', 'qipao-back'],
    img: [['qipao-front', 'Front', P], ['qipao-turn', 'Three-quarter', P], ['qipao-side', 'Side', P], ['qipao-back', 'Back', P]] },
  { slug: 'racerback-active-set', word: 'Active', name: 'Racerback active set', cat: 'Activewear', bg: '#b5d4cc', text: 'Racerback crop top with flared high-waist leggings and a cross-strap back, shown in four colorways.', focus: ['Stretch fit', 'Colorways'], cuts: ['active-mint-front', 'active-rose-front', 'active-crimson-front', 'active-noir-front'],
    img: [['active-rose-front', 'Rose, front', T], ['active-rose-back', 'Rose, back', T], ['active-noir-front', 'Noir, front', T], ['active-noir-back', 'Noir, back', T], ['active-crimson-front', 'Crimson, front', T], ['active-crimson-back', 'Crimson, back', T], ['active-mint-front', 'Mint, front', T]] },
  { slug: 'polo-and-wide-leg-pant', word: 'Polo', name: 'Polo and wide-leg pant', cat: 'Menswear', bg: '#c9cbb4', text: 'Boxy cream polo with a two-button placket, worn with black wide-leg pants. The close-up shows the collar and knit surface.', focus: ['Collar', 'Placket', 'Knit surface'], cuts: ['polo'],
    img: [['polo-front', 'Front', P], ['polo-detail', 'Collar and placket', P]] },
  { slug: 'ruffle-apron-dress', word: 'Ruffle', name: 'Ruffle apron dress', cat: 'Dresses', bg: '#eba9ae', text: 'Pink puff-sleeve dress with a ruffled bib, bows and a tiered skirt under a gathered apron.', focus: ['Gathers', 'Trims', 'Layering'], cuts: ['apron-front'],
    img: [['apron-front', 'Front', T], ['apron-left', 'Left', T], ['apron-right', 'Right', T], ['apron-detail', 'Bib and bows', T], ['apron-back', 'Back', T]] },
  { slug: 'halter-gown', word: 'Halter', name: 'Halter gown', cat: 'Eveningwear', bg: '#12070a', dark: true, text: 'Floor-length halter gown with a sheer teardrop panel, cut-out waist and double high slit.', focus: ['Simulation', 'Drape', 'Presentation render'], cuts: ['halter-front', 'halter-turn', 'halter-side', 'halter-back'],
    img: [['halter-front', 'Front', 0.568], ['halter-turn', 'Three-quarter', 2 / 3], ['halter-side', 'Side', 2 / 3], ['halter-back', 'Back', 2 / 3]] },
  { slug: 'ruffle-halter-gown', name: 'Ruffle halter gown', cat: 'Eveningwear', bg: '#060606', dark: true, text: 'Layered ruffle volume across the full silhouette, staged for a runway-style presentation.', focus: ['Ruffles', 'Stage lighting'], cuts: [],
    img: [['ruffle-stage', 'Full stage', 11 / 12], ['ruffle-close', 'Close view', 11 / 12]] },
  { slug: 'hoodie-and-pant', name: 'Hoodie and pant', cat: 'Streetwear', bg: '#d6b4b3', text: 'Oversized hoodie with wide-leg pants. Organic color-block panels in four colorways, mirrored across front and back.', focus: ['Color blocking', 'Colorways', 'Volume'], cuts: [],
    img: [['hoodie-fuchsia-front', 'Fuchsia, front', P], ['hoodie-fuchsia-back', 'Fuchsia, back', P], ['hoodie-fuchsia-turn', 'Fuchsia, three-quarter', P], ['hoodie-teal-front', 'Teal, front', P], ['hoodie-teal-back', 'Teal, back', P], ['hoodie-teal-turn', 'Teal, three-quarter', P], ['hoodie-maroon-front', 'Maroon, front', P], ['hoodie-maroon-back', 'Maroon, back', P], ['hoodie-maroon-turn', 'Maroon, three-quarter', P], ['hoodie-charcoal-turn', 'Charcoal, three-quarter', P], ['hoodie-charcoal-back', 'Charcoal, back', P]] },
  { slug: 'leather-bomber', name: 'Leather bomber', cat: 'Outerwear', bg: '#1f1b19', dark: true, text: 'Oversized bomber in croc-embossed leather, with collar, zip and panel seams modelled up close.', focus: ['Material mapping', 'Texture detail'], cuts: [],
    img: [['bomber-front', 'Front', P], ['bomber-side', 'Three-quarter', P], ['bomber-detail', 'Collar and surface', P]] },
  { slug: 'cowl-neck-mini', name: 'Cowl neck mini', cat: 'Dresses', bg: '#dcdade', text: 'Sleeveless mini with a soft cowl neckline and side-gathered drape.', focus: ['Drape', 'Gathers'], cuts: [],
    img: [['cowl-front', 'Front', P], ['cowl-side', 'Three-quarter', P], ['cowl-detail', 'Cowl and gathers', P]] },
  { slug: 'kids-dresses', name: 'Kids dresses', cat: 'Kidswear', bg: '#cdd6bf', text: 'Relaxed babydoll dresses with gathered puff sleeves and a soft empire seam, plus a ruffle-front top.', focus: ['Kids fit', 'Gathers'], cuts: [],
    img: [['puff-front', 'Carmine babydoll', P], ['puff-pose', 'Carmine, posed', P], ['puff-half', 'Puff sleeve', P], ['puff-detail', 'Empire seam gathers', P], ['sage-dress', 'Sage babydoll', 0.64], ['ruffle-top', 'Ruffle-front top', P]] },
];
export const jobs = [
  { role: '3D Fashion Designer', at: 'TOCOLABS', when: 'October 2026 to now', text: 'More than 100 garments taken in CLO 3D from first concept to virtual sample and presentation render, in knit and woven. Over 150 front and back flats and tech packs, plus grading, fit correction, fabric consumption and pattern layouts.' },
  { role: 'Fashion Design Intern', at: 'TOCOLABS', when: 'July to September 2026', text: 'Garment flats, construction details, CLO 3D pattern development and sample measurements for the design team.' },
  { role: 'Jr. CAD Executive', at: 'Smart Creative Zone', when: 'March 2025 to June 2026', text: '2D patterns for T-shirts, shirts, formal and denim pants in Gerber AccuMark PDS, graded across sizes to production requirements.' },
  { role: 'Apparel Embellishment Designer', at: 'Wahab Group (Trendy Designs)', when: 'May 2024 to February 2025', text: 'Stone and pearl embellishments, from placement and detailing through to production with the factory team.' },
];
export const count = looks.reduce((n, l) => n + l.img.length, 0);
