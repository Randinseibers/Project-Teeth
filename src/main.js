import './style.css'

import * as THREE from 'three'
import { Sky } from 'three/addons/objects/Sky.js'
// ------------------------
// Scene
// ------------------------

const scene = new THREE.Scene()

scene.fog = new THREE.FogExp2(0xb9d9e8, 0.0025)

// ------------------------
// Sky
// ------------------------

const sky = new Sky()

sky.scale.setScalar(450000)

scene.add(sky)

const skyUniforms = sky.material.uniforms

skyUniforms.turbidity.value = 7
skyUniforms.rayleigh.value = 2.4
skyUniforms.mieCoefficient.value = 0.006
skyUniforms.mieDirectionalG.value = 0.82

const sunPosition = new THREE.Vector3()

const sunElevation = 8
const sunAzimuth = 205

const phi = THREE.MathUtils.degToRad(90 - sunElevation)
const theta = THREE.MathUtils.degToRad(sunAzimuth)

sunPosition.setFromSphericalCoords(1, phi, theta)

skyUniforms.sunPosition.value.copy(sunPosition)
// ------------------------
// Clouds
// ------------------------

function createCloudTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256

  const context = canvas.getContext('2d')
  context.clearRect(0, 0, canvas.width, canvas.height)

  const cloudParts = [
    [130, 145, 85],
    [205, 115, 105],
    [290, 135, 95],
    [365, 155, 70],
    [250, 165, 115]
  ]

  for (const [x, y, radius] of cloudParts) {
    const gradient = context.createRadialGradient(
      x,
      y,
      radius * 0.15,
      x,
      y,
      radius
    )

    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.72)')
    gradient.addColorStop(0.55, 'rgba(255, 255, 255, 0.38)')
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

    context.fillStyle = gradient
    context.beginPath()
    context.arc(x, y, radius, 0, Math.PI * 2)
    context.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  return texture
}

const cloudTexture = createCloudTexture()
const clouds = new THREE.Group()

scene.add(clouds)

function addCloud(x, y, z, width, opacity) {
  const material = new THREE.SpriteMaterial({
    map: cloudTexture,
    transparent: true,
    opacity,
    depthWrite: false
  })

  const cloud = new THREE.Sprite(material)

  cloud.position.set(x, y, z)
  cloud.scale.set(width, width * 0.45, 1)

  cloud.userData.startX = x
  cloud.userData.speed = 0.15 + Math.random() * 0.12

  clouds.add(cloud)
}

addCloud(-75, 32, -120, 44, 0.48)
addCloud(-20, 40, -155, 58, 0.36)
addCloud(38, 33, -130, 42, 0.42)
addCloud(88, 45, -175, 62, 0.32)
addCloud(118, 29, -115, 38, 0.38)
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

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
)

renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.85

document.body.appendChild(renderer.domElement)

// ------------------------
// Lighting
// ------------------------

const ambientLight = new THREE.HemisphereLight(
  0xbfe3ff,
  0x315d70,
  1.5
)

scene.add(ambientLight)

const sunLight = new THREE.DirectionalLight(
  0xffd7a0,
  3
)

sunLight.position
  .copy(sunPosition)
  .multiplyScalar(100)

scene.add(sunLight)

// ------------------------
// Ocean
// ------------------------

const oceanGeometry = new THREE.PlaneGeometry(300, 300, 200, 200)

const oceanMaterial = new THREE.MeshStandardMaterial({
  color: 0x17688f,
  roughness: 0.32,
  metalness: 0.08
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
clouds.children.forEach((cloud) => {
  cloud.position.x =
    cloud.userData.startX + t * cloud.userData.speed

  if (cloud.position.x > 130) {
    cloud.userData.startX -= 260
  }
})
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