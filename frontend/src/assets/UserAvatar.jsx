// Avatar / foto profil pengguna Monsakun: kepala satu musang (PNG transparan asli).
// Mendukung src foto profil kustom bila tersedia; jika belum ada, otomatis memakai avatar default musang.
import avatarMusangPng from './avatar-musang.png';

export default function UserAvatar({ size = 40, src = null, name = 'Pengguna', className = '' }) {
  const isCustom = Boolean(src);
  return (
    <span
      className={('user-avatar ' + (isCustom ? 'is-custom ' : '') + className).trim()}
      style={{ width: size, height: size }}
    >
      <img
        src={src || avatarMusangPng}
        alt={`Foto profil ${name}`}
        width={size}
        height={size}
        className="user-avatar-img"
        draggable={false}
      />
    </span>
  );
}
