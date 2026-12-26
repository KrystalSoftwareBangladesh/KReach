<template>
  <BrandGate v-slot="{ brand }" needs="contacts.view">
    <ListTable :brand="brand" />
  </BrandGate>
</template>
