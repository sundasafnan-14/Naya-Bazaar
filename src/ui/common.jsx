import { Apple, Cookie, CupSoda, Milk, Croissant, Snowflake, SprayCan, Sparkles, ShoppingCart, Store } from 'lucide-react';
export const ICONS = { Apple, Cookie, CupSoda, Milk, Croissant, Snowflake, SprayCan, Sparkles, ShoppingCart, Store };
export const CatIcon = ({ name, ...p }) => { const I = ICONS[name] || Store; return <I {...p} />; };
export const stop = (e) => e.stopPropagation();
