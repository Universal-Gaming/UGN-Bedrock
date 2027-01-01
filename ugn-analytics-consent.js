/* UGN public website analytics. No Google tag is loaded before opt-in. */
(() => {
  'use strict';
  const HOSTS = ['bedrock.universalgaming.us'];
  if (location.protocol !== 'https:' || !HOSTS.includes(location.hostname)) return;
  const ID = 'G-EMLTD5YCER';
  const KEY = 'ugn_public_analytics_v1';
  const MAX_AGE = 180 * 86400000;
  const denied = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  let active = false, choice = '';
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && ['allow','decline'].includes(saved.choice) && Date.now() - saved.at < MAX_AGE) choice = saved.choice;
  } catch (_) {}
  function save(value) {
    choice = value;
    try { localStorage.setItem(KEY, JSON.stringify({choice:value,at:Date.now()})); } catch (_) {}
  }
  function start() {
    if (active || choice !== 'allow') return;
    active = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
    const tag = window.gtag;
    tag('consent','default',denied);
    tag('consent','update',{...denied,analytics_storage:'granted'});
    tag('js',new Date());
    tag('set','ads_data_redaction',true);
    tag('set','url_passthrough',false);
    let referrer = '';
    try { if (document.referrer) referrer = new URL(document.referrer).origin + '/'; } catch (_) {}
    const page = {page_location: location.origin + location.pathname, page_referrer:referrer, page_title:document.title};
    tag('config',ID,{...page,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_flags:'SameSite=Lax;Secure',cookie_expires:15552000,cookie_update:false});
    tag('event','page_view',page);
    const script = document.createElement('script');
    script.async = true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    script.id='ugn-google-analytics';
    document.head.append(script);
  }
  function classify(href) {
    let u;
    try { u = new URL(href, location.href); } catch (_) { return null; }
    if (u.protocol !== 'https:') return null;
    const host=u.hostname, path=u.pathname.toLowerCase();
    const invite = (host==='discord.gg' ? path.split('/')[1] : host==='discord.com' && path.startsWith('/invite/') ? path.split('/')[2] : '');
    const invites = {newgfwxxe5:'ugn_gaming',h5ypngnjcq:'ugn_studios',udkywsyee:'fbnc',nqydzzquwm:'ugn_gaming','4ea5cvjdqc':'ugn_development',apxvuyhugh:'project_extinction'};
    if (host==='discord.universalgaming.us') return ['discord_directory_click','ugn_discord_directory'];
    if (host==='studios-discord.universalgaming.us') return ['discord_join_click','ugn_studios'];
    if (invite) return ['discord_join_click',invites[invite] || (invite==='yndcvnudwy' || invite==='zytcjcrm5h' ? 'fbnc' : 'other')];
    if (host==='discord.com' && path==='/oauth2/authorize' && u.searchParams.get('client_id')==='1586280252575981580') return ['game_preview_click','ugn_craft_discord'];
    if (host==='craft.sdk.universalgaming.us' && (path==='/' || path==='/index.html')) return ['game_preview_click','ugn_craft_browser'];
    const releases = {'ugn-launcher':'ugn_worlds','ugn-blender':'ugn_model_engine','ugn-engine':'ugn_engine','ugn-communities':'ugn_communities','project-extinction-':'project_extinction'};
    if (host==='github.com' && path.startsWith('/universal-gaming/') && path.includes('/releases/download/')) {
      const product = releases[path.split('/')[2]];
      if (product) return ['project_download_click',product];
    }
    if (host==='joinfbnc.com' && path==='/') return ['partner_website_click','fbnc'];
    if (host==='www.universalgaming.us' || host==='universalgaming.us') return ['main_website_click','ugn'];
    return null;
  }
  document.addEventListener('click', e => {
    if (!active || choice !== 'allow' || e.defaultPrevented || !window.gtag) return;
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    const event = a && classify(a.href);
    if (event) window.gtag('event',event[0],{destination:event[1],transport_type:'beacon'});
  });
  function init() {

    const pane=document.createElement('section');
    pane.id='ugn-analytics-choice';
    pane.setAttribute('aria-label','Optional website analytics');
    pane.hidden=!!choice;
    pane.innerHTML='<strong>Help us grow</strong><p>Allow optional Google Analytics to help us understand which pages and community buttons are useful. No advertising personalization. Any displayed visitor counter is separate. <a href="https://projects.universalgaming.us/community/analytics-privacy.html">Analytics privacy</a></p><div class="ugn-choice-buttons"><button type="button" data-choice="allow">Allow analytics</button><button type="button" data-choice="decline">No thanks</button></div>';
    document.body.append(pane);
    pane.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
      const value=button.dataset.choice;
      save(value);
      pane.hidden=true;
      if(value==='allow') start();
      else if(active) {
        active=false;
        window['ga-disable-'+ID]=true;
        location.reload();
      }
    }));
    const settings=document.createElement('button');
    settings.id='ugn-analytics-settings';
    settings.type='button';
    settings.textContent='Analytics settings';
    settings.addEventListener('click',()=>{pane.hidden=!pane.hidden;if(!pane.hidden)pane.querySelector('button').focus();});
    (document.querySelector('footer nav, footer .footer-links, footer .footer-bottom, footer') || document.body).append(settings);
    if(choice==='allow')start();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

