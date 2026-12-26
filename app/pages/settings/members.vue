<template>
  <BrandGate v-slot="{ brand }" needs="members.manage">
    <MemberList :brand="brand" />
  </BrandGate>
</template>
