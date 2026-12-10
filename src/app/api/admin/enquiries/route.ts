import { adminList } from '@/lib/server/http';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const GET=adminList;
export {adminUpdate as PATCH} from '@/lib/server/http';
