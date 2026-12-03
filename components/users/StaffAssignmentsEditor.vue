<template>
  <fieldset class="min-w-0 space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700" :disabled="disabled">
    <legend class="px-1 text-sm font-bold">{{ copy.title }}</legend>
    <p v-if="!positions.length" class="text-xs leading-5 text-slate-500">{{ copy.hint }}</p>
    <div v-for="(row, index) in positionRows" :key="'position-' + index" class="min-w-0">
      <span :id="prefix + '-position-label-' + index" class="block text-xs font-semibold">{{ chart.position }}</span>
      <button type="button" class="app-control mt-1 flex w-full items-center justify-between gap-2 text-left"
        :aria-labelledby="prefix + '-position-label-' + index + ' ' + prefix + '-position-value-' + index"
        :aria-expanded="openPosition === index" @click="openPosition = openPosition === index ? null : index"
        :ref="'positionButton' + index" @keydown.esc="closePositions(index)">
        <span :id="prefix + '-position-value-' + index" class="min-w-0 break-words">{{ currentPositionLabel(row) }}</span>
        <span aria-hidden="true">▾</span>
      </button>
      <fieldset v-if="openPosition === index" class="mt-2 max-h-56 min-w-0 overflow-y-auto rounded-xl border p-2" @keydown.esc.stop="closePositions(index)">
        <legend class="sr-only">{{ chart.position }}</legend>
        <label v-for="option in positionOptions" :key="option.id" class="flex min-w-0 items-start gap-2 rounded-lg px-2 py-2 text-sm">
          <input type="radio" class="mt-1 shrink-0" :name="prefix + '-position-' + index"
            :checked="String(row.position_id || '') === String(option.id)" :disabled="option.id && positionTaken(option, index)"
            @click="choosePosition(index, option.id)" />
          <span class="min-w-0 break-words">{{ option.label }}</span>
        </label>
      </fieldset>
    </div>
    <CheckboxSelect :value="roleIds" :options="roleOptions" :label="positions.length ? chart.access : copy.roles" :placeholder="copy.chooseRole" :disabled="disabled" :id-prefix="prefix + '-roles'" @input="selectRoles" />
    <p v-if="!operatorRoles.length" class="text-xs leading-5 text-slate-500">{{ copy.productionHint }}</p>
    <div v-for="role in operatorRoles" :key="role.id" class="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-950" :data-workshop-role="role.name">
      <CheckboxSelect :value="workshopIds(role.id)" :options="workshopOptions" :label="copy.workshopsFor + ' ' + roleLabel(role)" :placeholder="copy.chooseWorkshop" :empty-label="copy.noWorkshops" :disabled="disabled" :id-prefix="prefix + '-workshops-' + role.id" @input="selectWorkshops(role.id, $event)" />
      <p class="mt-2 text-xs leading-5 text-slate-500">{{ copy.workshopHint }}</p>
    </div>
    <fieldset v-if="completeRows.length > 1" class="min-w-0 space-y-2 pt-2">
      <legend class="text-xs font-bold text-emerald-700 dark:text-emerald-300">{{ copy.primary }}</legend>
      <label v-for="row in completeRows" :key="row.index" class="flex min-w-0 items-start gap-2 text-sm"><input type="radio" class="mt-1 shrink-0" :name="prefix + '-primary'" :checked="row.index === 0" @change="makePrimary(row.index)" /><span class="min-w-0 break-words">{{ row.label }}</span></label>
    </fieldset>
  </fieldset>
</template>
<script>
import { OPERATOR_ROLES, assignmentCopy, selectedRoleIds, selectAssignmentRoles, selectAssignmentWorkshops } from '~/utils/staff-assignments'
import { membershipCopy } from '~/utils/membership-copy'
import { orgChartCopy } from '~/utils/org-chart'
import CheckboxSelect from '~/components/ui/CheckboxSelect.vue'
export default {
  components: { CheckboxSelect },
  props: { positions: { type: Array, default: () => [] }, value: { type: Array, required: true }, roles: { type: Array, default: () => [] }, factories: { type: Array, default: () => [] }, roleNames: { type: Object, default: () => ({}) }, disabled: { type: Boolean, default: false }, idPrefix: { type: String, default: '' } },
  data() { return { openPosition: null } },
  computed: {
    chart() { return orgChartCopy[this.$i18n?.locale] || orgChartCopy.hy },
    positionOptions() {
      return [{ id: '', label: this.chart.outsideChart }, ...this.positions.map(position => {
        const sharedName = this.positions.some(other => other.id !== position.id && other.name === position.name)
        return { ...position, label: sharedName ? position.name + ' · ' + this.positionAccess(position) : position.name }
      })]
    },
    positionRows() { return this.positions.length ? (this.value.length ? this.value : [{}]) : [] },
    copy() { return assignmentCopy(this.$i18n?.locale) },
    prefix() { return this.idPrefix || 'assignment-' + this._uid },
    roleIds() { return selectedRoleIds(this.value).filter(id => this.roles.some(role => Number(role.id) === id && role.name !== 'authenticatedUser')) },
    roleOptions() { return this.roles.filter(role => role.name !== 'authenticatedUser').map(role => ({ id: role.id, label: this.roleLabel(role) })) },
    operatorRoles() { return this.roles.filter(role => this.roleIds.includes(Number(role.id)) && OPERATOR_ROLES.includes(role.name)) },
    workshopOptions() { return this.factories.map(factory => ({ id: factory.id, label: factory.name })) },
    completeRows() {
      return this.value.map((row, index) => {
        const role = this.roles.find(role => String(role.id) === String(row.role_id))
        const factory = this.factories.find(factory => String(factory.id) === String(row.factory_id))
        if (!role || (OPERATOR_ROLES.includes(role.name) && !factory)) return null
        return { index, label: this.roleLabel(role) + (factory ? ' — ' + factory.name : '') }
      }).filter(Boolean)
    },
  },
  methods: {
    currentPositionLabel(row) {
      const position = this.positionOptions.find(item => item.id && String(item.id) === String(row.position_id))
      if (position) return position.label
      if (!row.role_id) return this.chart.choosePosition
      return this.positionAccess(row) + ' (' + this.chart.outsideChart + ')'
    },
    closePositions(index) {
      this.openPosition = null
      this.$nextTick(() => this.$refs['positionButton' + index]?.[0]?.focus())
    },
    choosePosition(index, id) {
      this.setPosition(index, String(id))
      this.closePositions(index)
    },
    positionAccess(position) {
      const role = this.roles.find(item => Number(item.id) === Number(position.role_id))
      const workshop = this.factories.find(item => Number(item.id) === Number(position.factory_id))
      return role ? [this.roleLabel(role), workshop?.name].filter(Boolean).join(' · ') : this.chart.accessNone
    },
    positionTaken(position, index) {
      return this.value.some((row, i) => i !== index && (Number(row.position_id) === Number(position.id) ||
        (position.role_id && Number(row.role_id) === Number(position.role_id) && Number(row.factory_id) === Number(position.factory_id))))
    },
    setPosition(index, id) {
      const rows = this.value.map(row => ({ ...row }))
      const position = this.positions.find(item => String(item.id) === id)
      rows[index] = { role_id: '', factory_id: null, ...rows[index], position_id: position?.id || null }
      if (position?.role_id) Object.assign(rows[index], { role_id: position.role_id, factory_id: position.factory_id })
      this.$emit('input', rows)
    },
    roleLabel(role) { return this.roleNames[role.name] || membershipCopy(this.$i18n?.locale).roles[role.name] || role.value || role.name },
    workshopIds(id) { return this.value.filter(row => String(row.role_id) === String(id)).map(row => Number(row.factory_id)).filter(Boolean) },
    selectRoles(ids) { this.$emit('input', selectAssignmentRoles(this.value, ids)) },
    selectWorkshops(id, ids) { this.$emit('input', selectAssignmentWorkshops(this.value, id, ids)) },
    makePrimary(index) { this.$emit('input', [this.value[index], ...this.value.filter((_, i) => i !== index)].map(row => ({ ...row }))) },
  },
}
</script>
