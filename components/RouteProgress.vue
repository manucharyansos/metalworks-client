<template>
  <span v-if="stages.length" class="mt-2 block min-w-0 text-xs leading-5">
    <strong class="block text-slate-700 dark:text-slate-200">{{ c.title }} · {{ done }}/{{ stages.length }} {{ c.done }}</strong>
    <span v-for="item in visibleStages" :key="item.step.id" class="block break-words" :class="tone[item.state]">
      {{ item.step.factory?.name || '#' + item.step.factory_id }} · {{ label(item) }}<span v-if="detailed && item.state === 'blocked' && item.step.waiting_for?.length"> · {{ item.step.waiting_for.join(', ') }}</span>
    </span>
  </span>
</template>
<script>
import { workshopSteps, boardColumnForStep, stepStatusText } from '@/utils/task-board'
import { isStepCompleted, isStepRejected } from '@/utils/task-workflow'

const copy = {
  hy: { title: 'Արտադրական երթուղի', done: 'ավարտված', ready: 'Պատրաստ է սկսելու', blocked: 'Սպասում է նախորդ փուլին', stopped: 'Չեղարկված' },
  ru: { title: 'Производственный маршрут', done: 'завершено', ready: 'Можно начинать', blocked: 'Ожидает предыдущий этап', stopped: 'Отменено' },
  en: { title: 'Production route', done: 'completed', ready: 'Ready to start', blocked: 'Waiting for prerequisite', stopped: 'Cancelled' },
}
export default {
  props: { order: Object, detailed: Boolean },
  data: () => ({
    tone: { active: 'font-bold text-blue-700 dark:text-blue-300', review: 'font-bold text-amber-700 dark:text-amber-300', ready: 'text-teal-700 dark:text-teal-300', done: 'text-emerald-700 dark:text-emerald-300', stopped: 'text-rose-700 dark:text-rose-300', blocked: 'text-slate-600 dark:text-slate-400' },
  }),
  computed: {
    c() { return copy[this.$i18n?.locale] || copy.hy },
    stages() {
      return workshopSteps(this.order)
        .sort((a, b) => (a.route_position || 0) - (b.route_position || 0) || a.id - b.id)
        .map(step => ({ step, state: this.state(step) }))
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
