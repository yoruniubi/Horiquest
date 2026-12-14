<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { currentLocale, setLocale, type AppLocale } from "@/i18n";
import { prefs, setDdlCheckTime } from "@/lib/prefs";
import { pendingCount } from "@/lib/tasks";

const { t } = useI18n();

const locales: { value: AppLocale; label: string }[] = [
  { value: "zh-CN", label: "简体中文" },
  { value: "en", label: "English" },
];

const activeLocale = computed(() => currentLocale());
const checkTime = computed({
  get: () => prefs.value.ddlCheckTime,
  set: (value: string) => setDdlCheckTime(value),
});
</script>

<template>
  <ScrollArea class="min-h-0 flex-1">
    <div class="flex flex-col gap-3 p-3">
      <section class="flex flex-col gap-2">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text-muted">
          {{ t("setting.language") }}
        </h2>
        <div class="flex gap-1">
          <button
            v-for="item in locales"
            :key="item.value"
            type="button"
            class="h-7 flex-1 cursor-pointer rounded-md border text-xs transition-colors duration-120 ease-out"
            :class="
              activeLocale === item.value
                ? 'border-hq-accent text-hq-accent'
                : 'border-hq-border text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text'
            "
            @click="setLocale(item.value)"
          >{{ item.label }}</button>
        </div>
        <p class="text-[11px] text-hq-text-dim">{{ t("setting.languageDesc") }}</p>
      </section>

      <Separator class="bg-hq-border" />

      <section class="flex flex-col gap-2">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text-muted">
          {{ t("setting.ddlCheck") }}
        </h2>
        <div class="flex items-center gap-2">
          <input
            v-model="checkTime"
            type="time"
            class="h-7 flex-1 rounded-md border border-hq-border bg-hq-surface px-2 text-xs tabular-nums text-hq-text color-scheme:dark focus:border-hq-accent focus:outline-none"
          />
          <button
            type="button"
            class="h-7 cursor-pointer rounded-md border px-2 text-xs transition-colors duration-120 ease-out"
            :class="
              checkTime
                ? 'border-hq-border text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text'
                : 'border-hq-accent text-hq-accent'
            "
            @click="checkTime = checkTime ? '' : '22:00'"
          >{{ checkTime ? t("setting.ddlCheckOff") : t("setting.ddlCheckOn") }}</button>
        </div>
        <p class="text-[11px] text-hq-text-dim">{{ t("setting.ddlCheckDesc") }}</p>
      </section>

      <Separator class="bg-hq-border" />

      <section class="flex flex-col gap-1">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text-muted">
          {{ t("setting.taskData") }}
        </h2>
        <p class="text-[11px] text-hq-text-dim">
          {{ t("setting.taskDataDesc", { n: pendingCount }) }}
        </p>
      </section>

      <Separator class="bg-hq-border" />

      <section class="flex flex-col gap-1">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text-muted">
          {{ t("setting.about") }}
        </h2>
        <p class="text-[11px] text-hq-text-dim">{{ t("setting.aboutDesc") }}</p>
      </section>
    </div>
  </ScrollArea>
</template>
