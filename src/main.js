import './style.css'

document.querySelector('#app').innerHTML = `
  <main class="scene">
    <div class="sky"></div>

    <div class="ocean">
      <div class="wave wave-back"></div>
      <div class="wave wave-middle"></div>
      <div class="wave wave-front"></div>
    </div>

    <div class="title">
      <p>PROJECT TEETH</p>
      <h1>The sea is calm.</h1>
    </div>
  </main>
`