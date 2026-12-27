<script setup lang="ts">
definePageMeta({ validate: (route) => isChannel(route.params.channel), key: (route) => route.path });
const channel = useRoute().params.channel as 'sms' | 'email';
</script>

<template>
  <BrandGate v-slot="{ brand }" needs="contacts.view">
    <TemplateList :brand="brand" :channel="channel" />
  </BrandGate>
</template>
