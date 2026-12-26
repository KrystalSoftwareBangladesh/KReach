<script setup lang="ts">
definePageMeta({
  validate: (route) => isChannel(route.params.channel) && /^\d+$/.test(String(route.params.id)),
  key: (route) => route.path,
});
const route = useRoute();
const channel = route.params.channel as 'sms' | 'email';
const id = Number(route.params.id);
</script>

<template>
  <BrandGate v-slot="{ brand }" needs="contacts.view">
    <CampaignDetail :brand="brand" :channel="channel" :id="id" />
  </BrandGate>
</template>
