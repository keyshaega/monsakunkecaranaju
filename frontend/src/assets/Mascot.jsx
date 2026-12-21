// Maskot utama Monsakun: gambar tiga musang berpelukan (PNG transparan asli).
// Proporsi asli dipertahankan melalui object-fit: contain.
import mascotPng from './mascot-musang.png';

// Komponen gambar maskot dengan ukuran, teks alternatif, dan class opsional
export default function Mascot({ size = 140, alt = 'Maskot Monsakun', className = '' }) {
  return (
    <img
      src={mascotPng}
      alt={alt}
      width={size}
      height={size}
      className={('mascot-img ' + className).trim()}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}
