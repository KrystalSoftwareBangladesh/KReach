<template>
  <BrandGate v-slot="{ brand }" needs="contacts.view">
    <SuppressionTable :brand="brand" />
  </BrandGate>
</template>
