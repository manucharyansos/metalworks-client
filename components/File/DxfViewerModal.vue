<template>
  <div class="w-full h-full relative">
    <button
      class="absolute top-3 right-3 z-10 flex items-center justify-center rounded-lg text-sm transition"
      @click="$emit('close')"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        x="0px"
        y="0px"
        width="30"
        height="30"
        viewBox="0 0 48 48"
        class="hover:animate-pulse"
      >
        <path
          fill="#F44336"
          d="M21.5 4.5H26.501V43.5H21.5z"
          transform="rotate(45.001 24 24)"
        ></path>
        <path
          fill="#F44336"
          d="M21.5 4.5H26.5V43.501H21.5z"
          transform="rotate(135.008 24 24)"
        ></path>
      </svg>
    </button>

    <canvas ref="canvas" class="relative w-full h-full block"></canvas>
    <div ref="vectorLayer" class="absolute inset-0 pointer-events-none overflow-hidden"></div>

    <div
      v-if="showLaserInfo && (laserLengthMmRounded > 0 || drawingSizeText)"
      class="absolute left-2 top-2 px-3 py-1.5 rounded-lg bg-black/70 text-[11px] text-white backdrop-blur-sm flex flex-col gap-0.5 max-w-[280px]"
      data-dxf-info
    >
      <div v-if="materialInfo" class="font-medium truncate">
        {{ materialInfo }}
      </div>
      <div v-if="drawingSizeText" class="opacity-80" data-dxf-size>
        {{ t.size }}:
        <span class="font-semibold">{{ drawingSizeText }}</span>
        {{ t.unitMm }}
      </div>
      <div v-if="laserLengthMmRounded > 0" class="opacity-80" data-dxf-cut>
        {{ t.cutLength }}:
        <span class="font-semibold">{{ laserLengthMmRounded }}</span>
        {{ t.unitMm }}
      </div>
      <div v-if="measure" class="opacity-80" data-dxf-pierces>
        {{ t.pierces }}:
        <span class="font-semibold">{{ measure.pierces }}</span>
      </div>
      <div v-if="measure && measure.bends" class="opacity-80" data-dxf-bends>
        {{ t.bends }}:
        <span class="font-semibold">{{ measure.bends }}</span>
      </div>
      <div
        v-if="measure && measure.openContours"
        class="font-semibold text-amber-300"
        data-dxf-open
      >
        {{ t.openOutlines }}: {{ measure.openContours }}
      </div>
      <div v-if="areaText" class="opacity-80" data-dxf-area>
        {{ t.area }}: <span class="font-semibold">{{ areaText }}</span>
      </div>
    </div>

    <div
      v-if="error"
      class="absolute left-2 bottom-2 px-2 py-1 text-xs rounded bg-red-600 text-white"
    >
      {{ t.dxfError }} — {{ error }}
    </div>
    <FileProductionAttributes
      v-if="showProductionAttributes && fileMeta"
      :file="fileMeta"
      class="absolute bottom-2 left-2 max-w-[85%] rounded-lg bg-white/90 p-2 dark:bg-slate-900/90"
    />
    <notifications />
  </div>
</template>

<script>
import * as THREE from 'three'
import { SVGRenderer } from 'three/examples/jsm/renderers/SVGRenderer.js'
import DxfParser from 'dxf-parser'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import FileProductionAttributes from '@/components/File/FileProductionAttributes.vue'
import { measureDxf } from '@/utils/dxf-measure'

const COPY = {
  hy: {
    cutLength: 'Գծամետրում',
    size: 'Լայնություն × բարձրություն',
    unitMm: 'մմ',
    pierces: 'Ծակումներ',
    bends: 'Ծռման գծեր',
    openOutlines: 'Չփակված եզրագծեր',
    area: 'Մակերես',
    unitM2: 'մ²',
    unitCm2: 'սմ²',
    dxfError: 'DXF սխալ',
    emptyFile: 'Ֆայլի տվյալները դատարկ են',
    loadError: 'Չհաջողվեց բեռնել DXF-ը',
    viewerInit: 'Դիտիչը չի սկզբնավորվել',
    emptyDrawing: 'DXF-ը դատարկ է կամ չի պարունակում գծագրեր',
    parseError: 'DXF-ը չի կարող մշակվել',
  },
  ru: {
    cutLength: 'Длина реза',
    size: 'Ширина × высота',
    unitMm: 'мм',
    pierces: 'Врезки',
    bends: 'Линии гиба',
    openOutlines: 'Незамкнутые контуры',
    area: 'Площадь',
    unitM2: 'м²',
    unitCm2: 'см²',
    dxfError: 'Ошибка DXF',
    emptyFile: 'Файл не содержит данных',
    loadError: 'Не удалось загрузить DXF',
    viewerInit: 'Просмотрщик не инициализирован',
    emptyDrawing: 'DXF пуст или не содержит чертежа',
    parseError: 'Не удалось обработать DXF',
  },
  en: {
    cutLength: 'Cut length',
    size: 'Width × height',
    unitMm: 'mm',
    pierces: 'Pierces',
    bends: 'Bend lines',
    openOutlines: 'Open outlines',
    area: 'Area',
    unitM2: 'm²',
    unitCm2: 'cm²',
    dxfError: 'DXF error',
    emptyFile: 'The file contains no data',
    loadError: 'Could not load DXF',
    viewerInit: 'Viewer is not initialized',
    emptyDrawing: 'DXF is empty or contains no drawing',
    parseError: 'Could not process DXF',
  },
}

export default {
  name: 'DxfCanvasViewer',
  components: { FileProductionAttributes },
  props: {
    dxfUrl: { type: String, required: true },
    fileMeta: {
      type: Object,
      default: null,
    },
    showLaserInfo: {
      type: Boolean,
      default: true,
    },
    showProductionAttributes: {
      type: Boolean,
      default: true,
    },
    exactUrl: Boolean,
  },
  data() {
    return {
      scene: null,
      camera: null,
      renderer: null,
      controls: null,
      dxfGroup: null,
      error: null,
      raf: null,
      laserLengthMm: 0,
      // Overall drawing extents (same units as the cut length).
      drawingSize: null,
      // The measurement the server prices with (utils/dxf-measure.js).
      measure: null,
      loadRequest: 0,
    }
  },
  computed: {
    locale() {
      const code = String(this.$i18n?.locale || 'hy')
        .toLowerCase()
        .split('-')[0]
      return ['hy', 'ru', 'en'].includes(code) ? code : 'hy'
    },
    t() {
      return COPY[this.locale] || COPY.hy
    },
    drawingSizeText() {
      const size = this.measure
        ? { width: this.measure.widthMm, height: this.measure.heightMm }
        : this.drawingSize
      if (!size || !(size.width > 0 || size.height > 0)) return ''
      const round = (value) => Number(value.toFixed(1))
      return `${round(size.width)} × ${round(size.height)}`
    },
    laserLengthMmRounded() {
      const length = this.measure ? this.measure.cutLengthMm : this.laserLengthMm
      if (!length) return 0
      return Number(length.toFixed(1))
    },
    areaText() {
      const area = this.measure?.areaMm2
      if (!(area > 0)) return ''
      // Small parts read better in cm², sheets in m².
      if (area >= 100000) return `${(area / 1e6).toFixed(2)} ${this.t.unitM2}`
      return `${(area / 100).toFixed(1)} ${this.t.unitCm2}`
    },
    materialInfo() {
      if (!this.fileMeta) return ''
      const mat =
        this.fileMeta.material_type ||
        this.fileMeta.material ||
        this.fileMeta.materialType ||
        ''
      const th = this.fileMeta.thickness || ''
      if (mat && th) return `${mat} (${th})`
      return mat || th || ''
    },
  },
  watch: {
    dxfUrl() {
      this.loadDxfFile()
    },
    'fileMeta.id'() {
      this.loadDxfFile()
    },
  },
  mounted() {
    this.loadDxfFile()
    window.addEventListener('resize', this.onResize)
    // The drawing also resizes with its pane, not only with the window.
    if (typeof ResizeObserver === 'function' && this.$refs.canvas) {
      this.resizeObserver = new ResizeObserver(() => this.onResize())
      this.resizeObserver.observe(this.$refs.canvas)
    }
  },
  beforeDestroy() {
    ++this.loadRequest
    window.removeEventListener('resize', this.onResize)
    this.resizeObserver?.disconnect()
    this.resizeObserver = null
    this.cleanupThree()
  },
  methods: {
    resolveSecureUrl() {
      // A file that is not a project file (e.g. a customer request part) brings its own address.
      if (this.exactUrl && this.dxfUrl) return this.dxfUrl
      if (this.fileMeta?.id && this.$getPmpFileUrl) {
        return this.$getPmpFileUrl(this.fileMeta)
      }

      const raw = String(this.dxfUrl || '')
      if (!raw) return null

      if (/^https?:\/\//i.test(raw) || raw.startsWith('/api/secure-files/') || /^\/api\/profile\/orders\/\d+\/files\/(order|selected)-\d+(\?customer_company_id=\d+)?$/.test(raw)) {
        return raw
      }

      return this.$getFileUrl ? this.$getFileUrl(raw) : raw
    },

    normalizeDxfResponse(data) {
      if (typeof data === 'string') {
        const trimmed = data.trim()

        if (trimmed.startsWith('{')) {
          try {
            const parsed = JSON.parse(trimmed)
            if (parsed?.content) return atob(parsed.content)
          } catch (_) {}
        }

        return data
      }

      if (data?.content) {
        try {
          const decoded = atob(data.content)
          try {
            const parsed = JSON.parse(decoded)
            return parsed?.content ? atob(parsed.content) : decoded
          } catch (_) {
            return decoded
          }
        } catch (_) {
          return String(data.content)
        }
      }

      return String(data || '')
    },

    initThree() {
      const canvas = this.$refs.canvas
      if (!canvas) return

      const w = canvas.clientWidth || 960
      const h = canvas.clientHeight || 600

      this.scene = new THREE.Scene()
      this.camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 50000)
      this.camera.position.set(0, 0, 500)

      let vectorMode = false
      try {
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
      } catch (error) {
        if (!/webgl|context/i.test(error.message)) throw error
        // Keep the same scene, camera, and pointer controls without a GPU.
        this.renderer = new SVGRenderer()
        this.$refs.vectorLayer.appendChild(this.renderer.domElement)
        vectorMode = true
      }
      this.renderer.setClearColor(new THREE.Color(0xffffff), 1)
      this.renderer.setPixelRatio?.(window.devicePixelRatio || 1)
      this.renderer.setSize(w, h, false)

      this.controls = new OrbitControls(this.camera, canvas)
      this.controls.enableDamping = !vectorMode
      this.controls.dampingFactor = 0.08

      this.scene.add(new THREE.AmbientLight(0xffffff, 1))

      const animate = () => {
        if (!this.renderer || !this.scene || !this.camera || !this.controls)
          return
        this.raf = requestAnimationFrame(animate)
        this.controls.update()
        this.renderer.render(this.scene, this.camera)
      }
      if (vectorMode) {
        this.controls.addEventListener('change', this.renderVector)
      } else {
        animate()
      }
    },

    renderVector() {
      if (this.renderer && this.scene && this.camera)
        this.renderer.render(this.scene, this.camera)
    },

    onResize() {
      if (!this.renderer || !this.camera) return
      const canvas = this.$refs.canvas
      if (!canvas) return
      const w = canvas.clientWidth || 960
      const h = canvas.clientHeight || 600
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(w, h, false)
      if (this.$refs.vectorLayer.childElementCount) this.renderVector()
    },

    cleanupThree() {
      if (this.raf) {
        cancelAnimationFrame(this.raf)
        this.raf = null
      }

      this.controls?.removeEventListener('change', this.renderVector)
      this.$refs.vectorLayer?.replaceChildren()
      this.controls?.dispose?.()
      this.renderer?.dispose?.()

      if (this.dxfGroup) {
        this.dxfGroup.traverse((obj) => {
          obj.geometry?.dispose?.()
          if (Array.isArray(obj.material))
            obj.material.forEach((m) => m?.dispose?.())
          else obj.material?.dispose?.()
        })
      }

      this.scene = null
      this.camera = null
      this.renderer = null
      this.controls = null
      this.dxfGroup = null
      this.laserLengthMm = 0
      this.drawingSize = null
      this.measure = null
    },

    async loadDxfFile() {
      const request = ++this.loadRequest
      const current = () =>
        request === this.loadRequest &&
        !this._isDestroyed &&
        !this._isBeingDestroyed
      const secureUrl = this.resolveSecureUrl()
      if (!secureUrl) return

      try {
        this.error = null
        this.cleanupThree()
        await this.$nextTick()
        if (!current()) return
        this.laserLengthMm = 0

        const response = await this.$axios.get(secureUrl, {
          responseType: 'text',
          transformResponse: [(data) => data],
        })
        if (!current()) return

        if (response.status !== 200) throw new Error(`HTTP ${response.status}`)

        const dxfText = this.normalizeDxfResponse(response.data)
        if (!dxfText.trim()) throw new Error(this.t.emptyFile)

        await this.$nextTick()
        if (!current()) return
        if (!this.scene || !this.camera || !this.renderer) this.initThree()
        this.parseDxf(dxfText)
        try {
          this.measure = measureDxf(dxfText)
        } catch (_) {
          // Drawn but not measurable (e.g. no closed cut contours): keep the drawing's own numbers.
          this.measure = null
        }
      } catch (e) {
        if (!current()) return
        console.error(e)
        this.error = e?.response?.data?.message || e.message || this.t.loadError
        this.$notify?.({ text: this.error, type: 'error', duration: 4000 })
      }
    },

    parseDxf(dxfText) {
      try {
        const parser = new DxfParser()
        const dxf = parser.parseSync(dxfText)

        if (!this.scene) this.initThree()
        if (!this.scene) throw new Error(this.t.viewerInit)

        if (this.dxfGroup) this.scene.remove(this.dxfGroup)
        this.dxfGroup = new THREE.Group()

        this.laserLengthMm = 0

        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x000000 })
        const blueMaterial = new THREE.LineBasicMaterial({ color: 0x1e40af })

        const addEntity = (
          ent,
          targetGroup = this.dxfGroup,
          scaleFactor = 1
        ) => {
          try {
            if (ent.type === 'LINE') {
              const v1 = ent.vertices?.[0] || ent.start
              const v2 = ent.vertices?.[1] || ent.end
              if (!v1 || !v2) return

              const p1 = new THREE.Vector3(v1.x, v1.y, 0)
              const p2 = new THREE.Vector3(v2.x, v2.y, 0)

              const geom = new THREE.BufferGeometry().setFromPoints([p1, p2])
              targetGroup.add(new THREE.Line(geom, lineMaterial))

              this.laserLengthMm += p1.distanceTo(p2) * scaleFactor
            } else if (ent.type === 'LWPOLYLINE' || ent.type === 'POLYLINE') {
              if (!ent.vertices || ent.vertices.length < 2) return
              const pts = ent.vertices.map(
                (v) => new THREE.Vector3(v.x, v.y, 0)
              )
              if (ent.closed || ent.shape) pts.push(pts[0])
              const geom = new THREE.BufferGeometry().setFromPoints(pts)
              targetGroup.add(new THREE.Line(geom, lineMaterial))

              for (let i = 1; i < pts.length; i++) {
                this.laserLengthMm +=
                  pts[i].distanceTo(pts[i - 1]) * scaleFactor
              }
            } else if (ent.type === 'CIRCLE') {
              const geom = new THREE.CircleGeometry(ent.radius, 64)
              geom.translate(ent.center.x, ent.center.y, 0)
              const edges = new THREE.EdgesGeometry(geom)
              targetGroup.add(new THREE.LineSegments(edges, lineMaterial))

              this.laserLengthMm += 2 * Math.PI * ent.radius * scaleFactor
            } else if (ent.type === 'ARC') {
              const start = THREE.MathUtils.degToRad(ent.startAngle)
              const end = THREE.MathUtils.degToRad(ent.endAngle)
              const curve = new THREE.ArcCurve(
                ent.center.x,
                ent.center.y,
                ent.radius,
                start,
                end,
                end < start
              )
              const pts = curve
                .getPoints(64)
                .map((p) => new THREE.Vector3(p.x, p.y, 0))
              const geom = new THREE.BufferGeometry().setFromPoints(pts)
              targetGroup.add(new THREE.Line(geom, lineMaterial))

              for (let i = 1; i < pts.length; i++) {
                this.laserLengthMm +=
                  pts[i].distanceTo(pts[i - 1]) * scaleFactor
              }
            } else if (
              ent.type === 'SPLINE' &&
              ent.controlPoints?.length >= 2
            ) {
              const pts = ent.controlPoints.map(
                (p) => new THREE.Vector3(p.x, p.y, 0)
              )
              const curve = new THREE.CatmullRomCurve3(pts)
              curve.tension = 0.5
              const splinePts = curve.getPoints(100)
              const geom = new THREE.BufferGeometry().setFromPoints(splinePts)
              targetGroup.add(new THREE.Line(geom, blueMaterial))

              for (let i = 1; i < splinePts.length; i++) {
                this.laserLengthMm +=
                  splinePts[i].distanceTo(splinePts[i - 1]) * scaleFactor
              }
            } else if (ent.type === 'ELLIPSE') {
              const curve = new THREE.EllipseCurve(
                ent.center.x,
                ent.center.y,
                ent.majorRadius,
                ent.minorRadius,
                ent.startAngle || 0,
                ent.endAngle || Math.PI * 2,
                false,
                0
              )
              const pts = curve
                .getPoints(100)
                .map((p) => new THREE.Vector3(p.x, p.y, 0))
              const geom = new THREE.BufferGeometry().setFromPoints(pts)
              targetGroup.add(new THREE.Line(geom, lineMaterial))

              for (let i = 1; i < pts.length; i++) {
                this.laserLengthMm +=
                  pts[i].distanceTo(pts[i - 1]) * scaleFactor
              }
            } else if (ent.type === 'INSERT' && dxf.blocks?.[ent.name]) {
              const block = dxf.blocks[ent.name]
              const blockGroup = new THREE.Group()

              const sx = ent.scale?.x || ent.xScale || 1
              const sy = ent.scale?.y || ent.yScale || 1
              const s = (sx + sy) / 2 || 1

              block.entities?.forEach((subEnt) =>
                addEntity(subEnt, blockGroup, scaleFactor * s)
              )

              if (ent.position)
                blockGroup.position.set(ent.position.x, ent.position.y, 0)
              if (ent.rotation)
                blockGroup.rotation.z = THREE.MathUtils.degToRad(ent.rotation)

              blockGroup.scale.set(sx || 1, sy || 1, 1)
              targetGroup.add(blockGroup)
            }
          } catch (e) {
            console.warn('Entity error:', ent.type, e)
          }
        }

        dxf.entities?.forEach((ent) => addEntity(ent))

        if (this.dxfGroup.children.length === 0) {
          const modelBlock =
            dxf.blocks?.['*Model_Space'] || dxf.blocks?.['*Paper_Space']
          modelBlock?.entities?.forEach((ent) => addEntity(ent))
        }

        this.scene.add(this.dxfGroup)

        if (this.dxfGroup.children.length > 0) {
          const box = new THREE.Box3().setFromObject(this.dxfGroup)
          const center = box.getCenter(new THREE.Vector3())
          const size = box.getSize(new THREE.Vector3())
          this.drawingSize = { width: size.x, height: size.y }
          this.dxfGroup.position.sub(center)

          const maxDim = Math.max(size.x, size.y) || 100
          const dist =
            (maxDim / (2 * Math.tan((this.camera.fov * Math.PI) / 180 / 2))) *
            1.4
          this.camera.position.set(0, 0, Math.max(dist, 50))
          this.camera.lookAt(0, 0, 0)
          this.controls?.target?.set(0, 0, 0)
          this.controls?.update?.()
          if (this.$refs.vectorLayer.childElementCount) this.renderVector()
        } else {
          this.error = this.t.emptyDrawing
        }
      } catch (e) {
        console.error('DXF parse error:', e)
        this.error = e.message || this.t.parseError
        this.$notify?.({ text: this.error, type: 'error', duration: 5000 })
      }
    },
  },
}
</script>
