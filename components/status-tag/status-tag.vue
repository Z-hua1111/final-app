<template>
	<text class="tag" :class="cls">{{ status }}</text>
</template>

<script>
import { statusClass } from '@/store/index.js'
export default {
	name: 'status-tag',
	props: {
		status: { type: String, required: true }
	},
	computed: {
		cls() {
			return statusClass(this.status)
		}
	}
}
</script>
