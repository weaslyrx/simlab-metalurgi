import { q } from "./db";
// shift 1 = 3 jam, shift 2 = 4 jam; digandakan bila rekan hari itu shifting
export const rekap = (dari: string, sampai: string) => q(`select u.username, u.nama,
  coalesce(sum((case p.shift when 1 then 3 when 2 then 4 end) *
   (case when exists(select 1 from jadwal s where s.tanggal=j.tanggal and s.status='shifting') then 2 else 1 end)),0)::int total
  from users u
  left join jadwal j on j.user_id=u.id and j.tanggal between coalesce($1::date,'-infinity') and coalesce($2::date,'infinity')
  left join presensi p on p.jadwal_id=j.id
  where u.role='asisten' group by u.id order by u.nama`, [dari || null, sampai || null]);
