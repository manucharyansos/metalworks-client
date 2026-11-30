<template>
  <span v-if="stages.length" class="route-progress" :class="{ 'route-progress--full': detailed }">
    <span class="route-heading"><strong>{{ c.title }}</strong><span>{{ done }}/{{ stages.length }} {{ c.done }}</span></span>
    <span v-for="item in visibleStages" :key="item.step.id" class="route-stage" :data-state="item.state">
      <span class="route-number">{{ item.number }}</span>
      <span class="route-name">{{ item.step.factory?.name || '#' + item.step.factory_id }}</span>
      <span class="route-status">{{ label(item) }}</span>
      <span v-if="detailed && item.state === 'blocked' && item.step.waiting_for?.length" class="route-wait">{{ item.step.waiting_for.join(', ') }}</span>
    </span>
  </span>
</template>
<script>
import { workshopSteps, boardColumnForStep, stepStatusText } from '@/utils/task-board'
import { isStepCompleted, isStepRejected } from '@/utils/task-workflow'

import { displayRouteSteps } from '@/utils/production-route'

const copy = {
  hy: { title: 'Արտադրական երթուղի', done: 'ավարտված', ready: 'Պատրաստ է սկսելու', blocked: 'Սպասում է նախորդ փուլին', stopped: 'Չեղարկված' },
  ru: { title: 'Производственный маршрут', done: 'завершено', ready: 'Можно начинать', blocked: 'Ожидает предыдущий этап', stopped: 'Отменено' },
  en: { title: 'Production route', done: 'completed', ready: 'Ready to start', blocked: 'Waiting for prerequisite', stopped: 'Cancelled' },
}
export default {
  props: { order: Object, detailed: Boolean },
  computed: {
    c() { return copy[this.$i18n?.locale] || copy.hy },
    stages() {
      return displayRouteSteps(workshopSteps(this.order)).map((step, index) => ({
        step, number: index + 1, state: this.state(step),
      }))
    },
    done() { return this.stages.filter(item => item.state === 'done').length },
    visibleStages() {
      if (this.detailed) return this.stages
      const current = this.stages.filter(item => ['active', 'ready', 'review'].includes(item.state))
      return current.length ? current : this.stages.filter(item => item.state !== 'done')
    },
  },
  methods: {
    state(step) {
      if (isStepCompleted(step)) return 'done'
      if (isStepRejected(step) || ['canceled', 'cancelled', 'rejected'].includes(this.order.status)) return 'stopped'
      if (step.awaiting_engineer_confirmation) return 'review'
      if (step.is_blocked) return 'blocked'
      return boardColumnForStep(step) === 'null' ? 'ready' : 'active'
    },
    label(item) {
      if (item.state === 'done') return this.c.done
      return this.c[item.state] || stepStatusText(item.step, this.$i18n?.locale)
    },
  },
}
</script>

<style scoped>
.route-progress { display:block; min-width:0; margin-top:.45rem; font-size:.78rem; line-height:1.4; }
.route-progress--full { padding:.8rem; border:1px solid #cbd5e1; border-radius:.8rem; background:#f8fafc; }
.route-heading { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:.25rem .75rem; margin-bottom:.4rem; }
.route-heading > span { font-variant-numeric:tabular-nums; opacity:.8; }
.route-stage { display:grid; grid-template-columns:1.5rem minmax(0,1fr) auto; align-items:center; gap:.15rem .45rem; padding:.3rem 0; }
.route-stage + .route-stage { border-top:1px solid #94a3b833; }
.route-number, .route-status { background:var(--stage-bg); color:var(--stage-ink); font-weight:650; }
.route-number { display:grid; place-items:center; width:1.45rem; height:1.45rem; border-radius:50%; }
.route-status { border-radius:.45rem; padding:.16rem .45rem; max-width:11rem; overflow-wrap:anywhere; }
.route-name { overflow-wrap:anywhere; font-weight:600; }
.route-wait { grid-column:2 / -1; font-size:.72rem; }
.route-stage { --stage-bg:#e2e8f0; --stage-ink:#334155; }
[data-state="done"] { --stage-bg:#dcfce7; --stage-ink:#166534; }
[data-state="active"] { --stage-bg:#dbeafe; --stage-ink:#1e40af; }
[data-state="review"] { --stage-bg:#fef3c7; --stage-ink:#92400e; }
[data-state="ready"] { --stage-bg:#ccfbf1; --stage-ink:#115e59; }
[data-state="stopped"] { --stage-bg:#ffe4e6; --stage-ink:#9f1239; }
.dark .route-progress--full { background:#172033; border-color:#475569; }
@media (max-width:640px) {
  .route-stage { grid-template-columns:1.5rem minmax(0,1fr); }
  .route-status { grid-column:2; justify-self:start; max-width:100%; }
}
</style>
