---
layout: home
title: Home
list_title: Latest projects
nav_icon: /assets/images/icons/nuvola/apps-kfm_home.png
---
<section class="full">
  <div class="window glass active">
    <div class="title-bar">
      <div class="title-bar-text"><h1>Open-source 3D-printed assistive technology</h1></div>
    </div>
    <div class="window-body has-space">
      <p>Hi, I'm Brennen! I lead the 3D Printed Assistive Technology Program for WATAP, providing <a href="https://watap.org/3d-printed-assistive-technology" rel="noopener">free 3D-printed assistive devices and resources to Washington state residents</a>.</p>
      <p>I work to connect engineering, medicine, and the disability community, primarily through open-source design.</p>
      <p>Every design here is free to download, print, and adapt.</p>
      <ul role="list">
        <li><a href="{{ '/projects/#ready-to-print' | relative_url }}">Browse ready-to-print devices</a></li>
        <li><a href="{{ '/projects/#work-in-progress' | relative_url }}">See works in progress</a></li>
        <li><a href="{{ '/collaborations/' | relative_url }}">Collaborations</a></li>
        <li><a href="{{ '/resources/' | relative_url }}">Resource Hub</a></li>
      </ul>
    </div>
  </div>
</section>

<section class="full">
  <h2 class="post-list-heading">{{ page.list_title | default: "Posts" }}</h2>
  {%- assign projects = site.projects | sort: "date" | reverse -%}
  <ul class="post-list" role="list">
    {%- for post in projects limit: 3 -%}
    <li>{% include project-card.html project=post %}</li>
    {%- endfor -%}
  </ul>
</section>

{% include home-sidebar.html %}

<section class="full" aria-labelledby="wa-residents">
  <div class="window glass active">
    <div class="title-bar">
      <div class="title-bar-text"><h2 id="wa-residents">Washington State residents</h2></div>
    </div>
    <div class="window-body has-space">
      <p>WATAP's 3D Printed Assistive Technology Program provides free 3D-printed assistive devices to Washington State residents. <a href="https://watap.org/3d-printed-assistive-technology" rel="noopener">See the program catalog and request form</a>.</p>
      <p>You can learn more about WATAP's wider mission here: <a href="https://watap.org/" rel="noopener">watap.org</a>.</p>
    </div>
  </div>
</section>

<section class="small">
  <div class="window glass active">
    <div class="title-bar">
      <div class="title-bar-text"><h2>Link to this site</h2></div>
    </div>
    <div class="window-body has-space">
      <p><a class="post-link" href="{{ '/' | relative_url }}">DIY Assistive Technology created by Brennen</a></p>
      <label for="link-code">Code for a link to this site</label>
      <textarea id="link-code" rows="3">&lt;a href="https://brennenjohnston.github.io/"&gt;DIY Assistive Technology created by Brennen&lt;/a&gt;</textarea>
    </div>
  </div>
</section>
