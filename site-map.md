---
layout: page
title: Site map
description: "Every page on this site, set out as folders."
permalink: /site-map/
---
{%- assign sorted = site.projects | sort: "date" | reverse -%}
{%- assign folder = '/assets/images/icons/nuvola/filesystems-folder.png' | relative_url -%}
{%- assign sheet = '/assets/images/icons/nuvola/mimetypes-html.png' | relative_url -%}
{%- assign groups = "ready|ready-to-print|Ready to print,prototype|work-in-progress|Work in progress,custom|custom-builds|Custom one-off builds" | split: "," -%}
{%- assign hub = "tactile-map-guide.md,guides/onshape-quick-start.md" | split: "," -%}
{%- assign about_site = "accessibility.md,sounds.md,player.html,credits.md,secrets.html" | split: "," -%}
<p>Every page on this site, set out as folders. A category without projects is left out until it has one.</p>
<ul class="tree-view has-connector" role="list">
  <li><a href="{{ '/' | relative_url }}"><img src="{{ sheet }}" alt="" width="24" height="24">Home</a></li>
  <li><a href="{{ '/projects/' | relative_url }}"><img src="{{ folder }}" alt="" width="24" height="24">Projects</a>
    <ul role="list">
      {%- for g in groups -%}
      {%- assign group = g | split: "|" -%}
      {%- assign members = sorted | where: "status", group[0] -%}
      <li><a href="{{ '/projects/' | relative_url }}#{{ group[1] }}"><img src="{{ folder }}" alt="" width="24" height="24">{{ group[2] }}</a>
        <ul role="list">
          {%- for p in members -%}
          <li><a href="{{ p.url | relative_url }}"><img src="{{ sheet }}" alt="" width="24" height="24">{{ p.title | escape }}</a></li>
          {%- endfor -%}
        </ul>
      </li>
      {%- endfor -%}
      <li><a href="{{ '/projects/' | relative_url }}#browse-by-category"><img src="{{ folder }}" alt="" width="24" height="24">Browse by category</a>
        <ul role="list">
          {%- for c in site.data.categories -%}
          {%- assign in_cat = site.projects | where_exp: "p", "p.categories contains c.slug" -%}
          {%- if in_cat.size == 0 -%}{%- continue -%}{%- endif -%}
          <li><a href="{{ c.url | relative_url }}"><img src="{{ sheet }}" alt="" width="24" height="24">{{ c.name }}</a></li>
          {%- endfor -%}
        </ul>
      </li>
    </ul>
  </li>
  <li><a href="{{ '/collaborations/' | relative_url }}"><img src="{{ sheet }}" alt="" width="24" height="24">Collaborations</a></li>
  <li><a href="{{ '/resources/' | relative_url }}"><img src="{{ folder }}" alt="" width="24" height="24">Resource Hub</a>
    <ul role="list">
      {%- for path in hub -%}
      {%- assign p = site.pages | where: "path", path | first -%}
      <li><a href="{{ p.url | relative_url }}"><img src="{{ sheet }}" alt="" width="24" height="24">{{ p.title | escape }}</a></li>
      {%- endfor -%}
    </ul>
  </li>
  <li><a href="{{ '/about/' | relative_url }}"><img src="{{ sheet }}" alt="" width="24" height="24">About</a></li>
  {%- for path in about_site -%}
  {%- assign p = site.pages | where: "path", path | first -%}
  <li><a href="{{ p.url | relative_url }}"><img src="{{ sheet }}" alt="" width="24" height="24">{{ p.title | escape }}</a></li>
  {%- endfor -%}
</ul>
