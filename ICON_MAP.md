# ICON_MAP

This document lists the approved icon names (Lucide primary) and emoji replacements used across the codebase.

Approved icons (Lucide name -> semantic use)

- Home -> home
- Menu -> mobile menu
- X -> close
- Check -> success / ok
- AlertTriangle -> warning / error
- Info -> info
- ExternalLink -> external link
- ArrowRight / ArrowUpRight -> arrows for external, continue
- Link -> link
- Share2 -> share actions
- QrCode -> QR generator
- Globe -> global / region
- Calendar -> date/time
- MapPin -> location
- Smartphone -> device / mobile
- Shield -> security
- Clock -> time / LCP
- User / Users -> user account / teams
- Settings -> settings
- Download / Upload -> file actions
- RefreshCw -> refresh
- Copy -> clipboard
- CheckCheck -> double-check / verified
- Eye / EyeOff -> visibility
- Search -> search
- Plus / Minus -> add/remove
- Trash2 -> delete
- Edit / Save -> edit/save
- Star / StarHalf -> ratings
- Zap -> fast / lightning
- Tag -> tags
- Heart -> favorite
- MessageCircle -> messages
- BarChart3 -> analytics

If you add icons, prefer adding to `src/components/ui/Icon.tsx` in the lucideMap. Avoid importing whole icon packs.
