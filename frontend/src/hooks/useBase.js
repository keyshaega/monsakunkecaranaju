// Hook untuk mengambil segmen prefix URL pertama (mis. "/guru" atau "/admin")
// Dipakai halaman bersama guru & admin agar link internal mengikuti role yang sedang aktif
import { useLocation } from 'react-router-dom';

export const useBase = () => '/' + useLocation().pathname.split('/')[1];
