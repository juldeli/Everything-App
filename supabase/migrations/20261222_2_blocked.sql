-- The block list (22 December 2026): one phone, one link, one ready-made app or one app the AI wrote can be stopped from
-- here, with no new version of the app. supabase/functions/_shared/blocked.ts says what each list holds. Read by the gates of
-- make, ai and net from the next request on; phones hear which apps are switched off when they next start.
insert into public.settings (key, value)
values ('blocked', '{"devices": [], "codes": [], "models": [], "pages": []}'::jsonb)
on conflict (key) do nothing;

-- The name an app is blocked by: SHA-256 (hex, lower case) of its page, the same as pageHash in _shared/blocked.ts (which says
-- exactly what is hashed). A page in reports or kept was sent with the design kit written in (withKit in src/lib/kit.ts); that
-- is taken out again first, so the page of a report gives the name its phone will look for:
--   select id, at, reason, name, public.page_hash(body) from public.reports where what = 'app' order by at desc;
create or replace function public.page_hash(p_html text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  page text := p_html;
  css constant text := E'<style data-kit>\n';
  deep constant text := E'\n<style data-kit-depth>\n';
  shut constant text := '</script>';
  at_kit integer := position(css in page);
  rest text;
  tag text;
begin
  if at_kit > 0 and position('<script data-kit>' in substr(page, at_kit)) > 0 then
    -- After the kit's style comes its script; the page goes on where that ends.
    rest := substr(page, at_kit);
    rest := substr(rest, position('<script data-kit>' in rest));
    rest := substr(rest, position(shut in rest) + length(shut));
    if left(rest, length(deep)) = deep then
      -- The layer of depth some ready-made apps have, and the two marks it left on the page's first tag.
      rest := substr(rest, position('<script data-kit-depth>' in rest));
      rest := substr(rest, position(shut in rest) + length(shut));
      page := left(page, at_kit - 1) || '<!--KIT-->' || rest;
      tag := substring(page from '<html[^>]*>');
      if tag is not null then
        page := overlay(page placing regexp_replace(tag, ' data-(depth|kit3d)="[^"]*"', '', 'g') from position(tag in page) for length(tag));
      end if;
    else
      page := left(page, at_kit - 1) || '<!--KIT-->' || rest;
    end if;
  end if;
  return encode(sha256(convert_to(page, 'UTF8')), 'hex');
end;
$$;
revoke all on function public.page_hash(text) from public, anon, authenticated;
