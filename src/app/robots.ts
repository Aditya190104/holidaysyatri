import type {MetadataRoute} from 'next';
import {origin,indexingEnabled} from '@/lib/seo';

export default function robots():MetadataRoute.Robots {
  return {
    rules:indexingEnabled()?{userAgent:'*',allow:'/',disallow:['/api/']}:{userAgent:'*',disallow:'/'},
    sitemap:origin+'/sitemap.xml'
  };
}
