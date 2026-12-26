<template>
  <BrandGate v-slot="{ brand }" needs="contacts.view">
    <SummaryBoard :brand="brand" />
  </BrandGate>
</template>
