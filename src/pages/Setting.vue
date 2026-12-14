<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { currentLocale, setLocale, type AppLocale } from "@/i18n";
import { prefs, setDdlCheckTime } from "@/lib/prefs";
import { storePath } from "@/lib/storage";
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

const dataPath = ref("");
onMounted(async () => {
  dataPath.value = await storePath();
});
</script>

<template>
  <ScrollArea class="min-h-0 flex-1">
    <div class="flex flex-col gap-3.5 p-3">
      <section class="flex flex-col gap-2">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.language") }}
        </h2>
        <div class="flex gap-1.5">
          <button
            v-for="item in locales"
            :key="item.value"
            type="button"
            class="h-8 flex-1 cursor-pointer rounded-sm border text-[13px] transition-colors duration-120 ease-out active:scale-[0.98]"
            :class="
              activeLocale === item.value
                ? 'border-hq-accent/70 bg-hq-accent/10 text-hq-accent'
                : 'border-hq-border text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text'
            "
            @click="setLocale(item.value)"
          >{{ item.label }}</button>
        </div>
        <p class="text-[11px] text-hq-text-dim">{{ t("setting.languageDesc") }}</p>
      </section>

      <Separator class="bg-hq-border" />

      <section class="flex flex-col gap-2">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.ddlCheck") }}
        </h2>
        <div class="flex items-center gap-1.5">
          <input
            v-model="checkTime"
            type="time"
            class="h-8 flex-1 rounded-sm border border-hq-border bg-hq-surface px-2 text-[13px] tabular-nums text-hq-text [color-scheme:dark] focus:border-hq-accent focus:outline-none"
          />
          <button
            type="button"
            class="h-8 cursor-pointer rounded-sm border px-2.5 text-[13px] transition-colors duration-120 ease-out active:scale-[0.98]"
            :class="
              checkTime
                ? 'border-hq-border text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text'
                : 'border-hq-accent/70 bg-hq-accent/10 text-hq-accent'
            "
            @click="checkTime = checkTime ? '' : '22:00'"
          >{{ checkTime ? t("setting.ddlCheckOff") : t("setting.ddlCheckOn") }}</button>
        </div>
        <p class="text-[11px] text-hq-text-dim">{{ t("setting.ddlCheckDesc") }}</p>
      </section>

      <Separator class="bg-hq-border" />

      <section class="flex flex-col gap-1">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.taskData") }}
        </h2>
        <p class="text-[11px] text-hq-text-dim">
          {{ t("setting.taskDataDesc", { n: pendingCount }) }}
        </p>
        <div v-if="dataPath" class="flex flex-col gap-1">
          <span class="text-[10px] text-hq-text-dim">{{ t("setting.dataPath") }}</span>
          <p
            class="cursor-text rounded-sm border border-hq-border/70 bg-hq-surface px-2 py-1.5 font-mono text-[10px] leading-relaxed break-all text-hq-text-muted select-text"
          >{{ dataPath }}</p>
        </div>
      </section>

      <Separator class="bg-hq-border" />

      <section class="flex flex-col gap-1">
        <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.about") }}
        </h2>
        <p class="text-[11px] text-hq-text-dim">{{ t("setting.aboutDesc") }}</p>
      </section>
    </div>
  </ScrollArea>
</template>