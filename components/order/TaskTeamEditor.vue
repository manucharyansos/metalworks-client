<template>
  <div
    class="my-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/60"
    data-task-team
  >
    <!-- The how-to sits behind "i": every workshop step shows this editor. -->
    <div class="flex max-w-md items-end gap-2">
      <label class="block min-w-0 flex-1">
        <span
          class="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >{{ c.primary }}</span
        >
        <select
          v-model.number="operator"
          :disabled="busy || disabled"
          class="app-control !py-2.5"
          @change="
            helpers = helpers.filter((id) => Number(id) !== Number(operator))
          "
        >
          <option value="">{{ c.chooseOperator }}</option>
          <option v-for="worker in workers" :key="worker.id" :value="worker.id">
            {{ worker.name }}
          </option>
        </select>
      </label>
      <InfoTooltip class="mb-1.5" align="right">{{ c.teamHelp }}</InfoTooltip>
    </div>
    <fieldset class="mt-4" :disabled="busy || disabled">
      <legend
        class="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
      >
        {{ c.helpers }}
      </legend>
      <div class="mt-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
        <label
          v-for="worker in workers.filter(
            (w) => Number(w.id) !== Number(operator)
          )"
          :key="worker.id"
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          ><input
            v-model="helpers"
            type="checkbox"
            class="h-4 w-4 rounded border-slate-300"
            :value="Number(worker.id)"
          />{{ worker.name }}</label
        >
      </div>
    </fieldset>
    <p
      v-if="rosterLoaded && !workers.length"
      class="mt-2 text-sm font-semibold text-amber-700 dark:text-amber-300"
    >
      {{ c.noWorkers }}
    </p>
    <!-- People saved on the step who are no longer production staff (now an
         engineer, or switched off) have no checkbox, so they are named here. -->
    <p
      v-if="staleOperator"
      class="mt-2 text-sm font-semibold text-amber-700 dark:text-amber-300"
      data-team-stale-operator
    >
      {{ c.staleOperator.replace('{name}', staleOperator.name || '#' + staleOperator.id) }}
    </p>
    <p
      v-if="staleHelpers.length"
      class="mt-2 text-sm font-semibold text-amber-700 dark:text-amber-300"
      data-team-stale-helpers
    >
      {{
        c.staleHelpers.replace(
          '{names}',
          staleHelpers.map((h) => h.name || '#' + h.id).join(', ')
        )
      }}
    </p>
    <p
      v-if="error"
      role="alert"
      class="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-300"
    >
      {{ error }}
    </p>
    <p
      v-if="saved"
      role="status"
      class="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
    >
      {{ c.teamSaved }}
    </p>
    <button
      type="button"
      class="app-button-primary mt-4 !rounded-xl !py-2.5"
      :disabled="busy || disabled || !workerIds.has(Number(operator)) || !changed"
      @click="save"
    >
      {{ c.saveTeam }}
    </button>
  </div>
</template>
<script>
import { planningCopy } from '@/utils/planning-copy'
export default {
  props: {
    step: { type: Object, required: true },
    workers: { type: Array, default: () => [] },
    rosterLoaded: Boolean,
    disabled: Boolean,
  },
  data: () => ({
    operator: '',
    helpers: [],
    busy: false,
    error: '',
    saved: false,
    serial: 0,
  }),
  computed: {
    c() {
      return planningCopy[this.$i18n?.locale] || planningCopy.hy
    },
    scope() {
      return `${this.$auth?.user?.id}:${this.$store?.state?.workspace?.company?.id}:${this.step.id}`
    },
    signature() {
      return `${this.scope}:${this.step.team_version}`
    },
    workerIds() {
      return new Set(this.workers.map((worker) => Number(worker.id)))
    },
    // Helpers saved on the step who are no longer production staff. They
    // leave the team on the next save instead of blocking it.
    staleHelpers() {
      if (!this.rosterLoaded && !this.workers.length) return []
      return (this.step.helpers || []).filter(
        (helper) => !this.workerIds.has(Number(helper.id))
      )
    },
    staleOperator() {
      const id = Number(this.step.operator_id)
      if (!id || (!this.rosterLoaded && !this.workers.length) || this.workerIds.has(id)) return null
      return this.step.operator || { id, name: this.step.operator_name }
    },
    // What a save sends: the chosen helpers who are still production staff.
    keptHelpers() {
      return this.rosterLoaded || this.workers.length
        ? this.helpers.filter((id) => this.workerIds.has(Number(id)))
        : [...this.helpers]
    },
    changed() {
      return (
        Number(this.operator) !== Number(this.step.operator_id) ||
        JSON.stringify([...this.keptHelpers].sort()) !==
          JSON.stringify(
            (this.step.helpers || []).map((h) => Number(h.id)).sort()
          )
      )
    },
  },
  watch: {
    changed: {
      immediate: true,
      handler(value) {
        this.$emit('dirty', value)
      },
    },
    signature: {
      immediate: true,
      handler() {
        ++this.serial
        this.operator = this.step.operator_id || ''
        this.helpers = (this.step.helpers || []).map((h) => Number(h.id))
        this.error = ''
        this.saved = false
        this.busy = false
      },
    },
  },
  beforeDestroy() {
    ++this.serial
  },
  methods: {
    async save() {
      if (this.busy || !this.workerIds.has(Number(this.operator)) || !this.changed) return
      const serial = ++this.serial
      this.busy = true
      this.error = ''
      this.saved = false
      try {
        const result = await this.$axios.$put(
          `/api/tasks/${this.step.order_id}/workshops/${this.step.id}/team`,
          {
            operator_id: Number(this.operator),
            helper_ids: this.keptHelpers,
            team_version: this.step.team_version,
          }
        )
        if (serial !== this.serial) return
        this.saved = true
        this.$emit('saved', result.order)
      } catch (e) {
        if (serial === this.serial)
          this.error =
            Object.values(e.response?.data?.errors || {}).flat()[0] ||
            e.response?.data?.message ||
            this.c.teamFailed
      } finally {
        if (serial === this.serial) this.busy = false
      }
    },
  },
}
</script>
