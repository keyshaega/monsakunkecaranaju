// Halaman bersama guru/admin butuh tahu prefix URL-nya (/guru atau /admin) buat bikin link
import { useLocation } from 'react-router-dom';

export const useBase = () => '/' + useLocation().pathname.split('/')[1];
