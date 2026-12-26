<template>
  <BrandGate v-slot="{ brand }" needs="senders.view">
    <SenderList :brand="brand" />
  </BrandGate>
</template>
