import './style.css'

import * as THREE from 'three'

// ------------------------
// Scene
// ------------------------

const scene = new THREE.Scene()
scene.fog = new THREE.Fog(0xbfdfff, 80, 220)

// ------------------------
// Camera
// ------------------------

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)

camera.position.set(0, 4, 12)

// ------------------------
// Renderer
// ------------------------

const renderer = new THREE.WebGLRenderer({
  antialias: true
})

renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(window.devicePixelRatio)
document.body.appendChild(renderer.domElement)

// ------------------------
// Lighting
// ------------------------

scene.add(new THREE.AmbientLight(0xffffff, 1.2))

const sun = new THREE.DirectionalLight(0xfff1c7, 2)
sun.position.set(-30, 50, 20)

scene.add(sun)

// ------------------------
// Ocean
// ------------------------

const oceanGeometry = new THREE.PlaneGeometry(300, 300, 200, 200)

const oceanMaterial = new THREE.MeshStandardMaterial({
  color: 0x2f82b8,
  roughness: 0.25,
  metalness: 0.05
})

const ocean = new THREE.Mesh(oceanGeometry, oceanMaterial)

ocean.rotation.x = -Math.PI / 2

scene.add(ocean)

// ------------------------
// Animation
// ------------------------

const clock = new THREE.Clock()

function animate() {

    requestAnimationFrame(animate)

    const t = clock.getElapsedTime()

    const vertices = ocean.geometry.attributes.position

    for (let i = 0; i < vertices.count; i++) {

        const x = vertices.getX(i)
        const y = vertices.getY(i)

        const wave =
            Math.sin(x * 0.12 + t) * 0.35 +
            Math.cos(y * 0.18 + t * 1.3) * 0.25

        vertices.setZ(i, wave)
    }

    vertices.needsUpdate = true

    ocean.geometry.computeVertexNormals()

    camera.position.y = 4 + Math.sin(t * 0.6) * 0.18
    camera.rotation.z = Math.sin(t * 0.25) * 0.008

    renderer.render(scene, camera)
}

animate()

// ------------------------

window.addEventListener('resize', () => {

    camera.aspect = window.innerWidth / window.innerHeight

    camera.updateProjectionMatrix()

    renderer.setSize(window.innerWidth, window.innerHeight)

})