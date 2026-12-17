<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import DebtSparkline from "@/components/DebtSparkline.vue";
import Segmented from "@/components/Segmented.vue";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { currentLocale, setLocale, type AppLocale } from "@/i18n";
import { setThemeMode } from "@/lib/appearance";
import { abandonedDebt } from "@/lib/debt";
import { bestDays, cleanDays, ledger, owedNow } from "@/lib/ledger";
import {
  IDLE_THRESHOLDS,
  prefs,
  setAsideMode,
  setDdlCheckTime,
  setIdleDays,
  setPressureRepeat,
  setSound,
  setTone,
} from "@/lib/prefs";
import type { AsideMode, Repeat, Sound } from "@/lib/prefs";
import type { Tone } from "@/lib/persona";
import { storePath } from "@/lib/storage";
import { pendingCount, tasks } from "@/lib/tasks";
import type { ThemeMode } from "@/theme";

const { t } = useI18n();

type SettingTab = "ledger" | "voice" | "general";

const tab = ref<SettingTab>("ledger");
const tabs = computed<{ value: SettingTab; label: string }[]>(() => [
  { value: "ledger", label: t("setting.tabLedger") },
  { value: "voice", label: t("setting.tabVoice") },
  { value: "general", label: t("setting.tabGeneral") },
]);

const locales: { value: AppLocale; label: string }[] = [
  { value: "zh-CN", label: "简体中文" },
  { value: "en", label: "English" },
];

const themes = computed<{ value: ThemeMode; label: string }[]>(() => [
  { value: "system", label: t("setting.themeSystem") },
  { value: "dark", label: t("setting.themeDark") },
  { value: "light", label: t("setting.themeLight") },
]);
const activeTheme = computed({
  get: () => prefs.value.theme,
  set: (value: ThemeMode) => setThemeMode(value),
});

const tones = computed<{ value: Tone; label: string }[]>(() => [
  { value: "full", label: t("setting.toneFull") },
  { value: "mild", label: t("setting.toneMild") },
  { value: "off", label: t("setting.toneOff") },
]);
const activeTone = computed({
  get: () => prefs.value.tone,
  set: (value: Tone) => setTone(value),
});

const sounds = computed<{ value: Sound; label: string }[]>(() => [
  { value: "all", label: t("setting.soundAll") },
  { value: "sfx", label: t("setting.soundSfx") },
  { value: "off", label: t("setting.soundOff") },
]);
const activeSound = computed({
  get: () => prefs.value.sound,
  set: (value: Sound) => setSound(value),
});

const activeLocale = computed({
  get: () => currentLocale(),
  set: (value: AppLocale) => setLocale(value),
});

const repeats = computed<{ value: Repeat; label: string }[]>(() => [
  { value: "day", label: t("setting.repeatDay") },
  { value: "launch", label: t("setting.repeatLaunch") },
]);
const activeRepeat = computed({
  get: () => prefs.value.pressureRepeat,
  set: (value: Repeat) => setPressureRepeat(value),
});

const asides = computed<{ value: AsideMode; label: string }[]>(() => [
  { value: "both", label: t("setting.asideBoth") },
  { value: "near", label: t("setting.asideNear") },
  { value: "idle", label: t("setting.asideIdle") },
  { value: "off", label: t("setting.asideOff") },
]);
const activeAside = computed({
  get: () => prefs.value.asideMode,
  set: (value: AsideMode) => setAsideMode(value),
});

const idleOptions = computed(() =>
  IDLE_THRESHOLDS.map((n) => ({ value: n, label: t("setting.daysN", { n }) })),
);
const activeIdleDays = computed({
  get: () => prefs.value.idleDays,
  set: (value: number) => setIdleDays(value),
});
const checkTime = computed({
  get: () => prefs.value.ddlCheckTime,
  set: (value: string) => setDdlCheckTime(value),
});

const dataPath = ref("");
onMounted(async () => {
  dataPath.value = await storePath();
});

const points = computed(() => ledger.value.map((point) => point.owed));
const owed = computed(() => owedNow());
const frozen = computed(() => abandonedDebt(tasks.value));

const clean = computed(() => cleanDays());
const best = computed(() => bestDays());

const delta7 = computed(() => {
  const list = ledger.value;
  if (list.length < 2) return null;
  const base = list[Math.max(0, list.length - 8)];
  const diff = owed.value - base.owed;
  return diff === 0 ? null : diff > 0 ? `+${diff}` : `−${-diff}`;
});
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="flex flex-none items-center border-b border-hq-border">
      <button
        v-for="item in tabs"
        :key="item.value"
        type="button"
        class="relative -mb-px h-9 flex-1 cursor-pointer text-center text-[12px] transition-colors duration-120 ease-out"
        :class="tab === item.value ? 'text-hq-text' : 'text-hq-text-dim hover:text-hq-text-muted'"
        @click="tab = item.value"
      >
        {{ item.label }}
        <span v-if="tab === item.value" class="absolute inset-x-0 bottom-0 h-px bg-hq-accent" />
      </button>
    </div>

    <ScrollArea class="min-h-0 flex-1">
      <div class="flex flex-col gap-3.5 p-3">
        <template v-if="tab === 'ledger'">
          <section class="flex flex-col gap-3">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("ledger.title") }}</h2>
            <div class="flex items-baseline gap-2">
              <span
                class="text-xl leading-none font-semibold tracking-[-0.01em] tabular-nums"
                :class="owed > 0 ? 'text-hq-danger' : 'text-hq-accent'"
              >{{ owed > 0 ? t("ledger.owed", { n: owed }) : t("app.owedNone") }}</span>
              <span
                v-if="delta7 !== null"
                class="text-[11px] tabular-nums"
                :class="delta7.startsWith('+') ? 'text-hq-danger' : 'text-hq-accent'"
              >{{ t("ledger.delta7", { n: delta7 }) }}</span>
            </div>
            <div class="flex flex-col gap-1.5">
              <DebtSparkline :points="points" />
              <div
                v-if="points.length >= 2"
                class="flex justify-between text-[11px] tabular-nums text-hq-text-muted"
              >
                <span>{{ t("ledger.oldest", { n: points.length }) }}</span>
                <span>{{ t("ledger.today") }}</span>
              </div>
              <p v-else class="text-[11px] text-hq-text-muted">{{ t("ledger.empty") }}</p>
            </div>
            <div class="flex flex-col gap-1.5 text-[11px] leading-none tabular-nums text-hq-text-muted">
              <span v-if="frozen.count > 0">{{ t("ledger.abandoned", { n: frozen.count, d: frozen.days }) }}</span>
              <span v-if="best > 0 || clean > 1" :class="clean > 0 ? 'text-hq-accent' : 'text-hq-text-muted'">
                {{ t("ledger.clean", { n: clean }) }}<span v-if="best > 0" class="text-hq-text-muted">
                  · {{ t("ledger.best", { n: best }) }}</span>
              </span>
            </div>
          </section>
        </template>

        <template v-else-if="tab === 'voice'">
          <section class="flex flex-col gap-2">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.ddlCheck") }}
            </h2>
            <div class="flex items-center gap-1.5">
              <input
                v-model="checkTime"
                type="time"
                class="h-8 flex-1 rounded-btn border border-hq-border bg-hq-surface px-2 text-[13px] tabular-nums text-hq-text focus:border-hq-accent focus:outline-none"
              />
              <button
                type="button"
                class="h-8 cursor-pointer rounded-btn border px-2.5 text-[13px] transition-colors duration-120 ease-out active:scale-[0.98]"
                :class="
                  checkTime
                    ? 'border-hq-border text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text'
                    : 'border-hq-accent/70 bg-hq-accent/10 text-hq-accent'
                "
                @click="checkTime = checkTime ? '' : '22:00'"
              >{{ checkTime ? t("setting.ddlCheckOff") : t("setting.ddlCheckOn") }}</button>
            </div>
          </section>

          <Separator class="bg-hq-border" />

          <section class="flex flex-col gap-2">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.repeat") }}</h2>
            <Segmented v-model="activeRepeat" :options="repeats" />
            <p class="text-[11px] leading-relaxed text-hq-text-muted">{{ t("setting.repeatHint") }}</p>
          </section>

          <Separator class="bg-hq-border" />

          <section class="flex flex-col gap-2">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.aside") }}</h2>
            <Segmented v-model="activeAside" :options="asides" dense />
            <p class="text-[11px] leading-relaxed text-hq-text-muted">{{ t("setting.asideHint") }}</p>
          </section>

          <template v-if="prefs.asideMode === 'both' || prefs.asideMode === 'idle'">
            <Separator class="bg-hq-border" />

            <section class="flex flex-col gap-2">
              <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">
                {{ t("setting.idleThreshold") }}
              </h2>
              <Segmented v-model="activeIdleDays" :options="idleOptions" />
              <p class="text-[11px] leading-relaxed text-hq-text-muted">{{ t("setting.idleHint") }}</p>
            </section>
          </template>

          <Separator class="bg-hq-border" />

          <section class="flex flex-col gap-2">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.tone") }}</h2>
            <Segmented v-model="activeTone" :options="tones" accent="persona" />
          </section>

          <Separator class="bg-hq-border" />

          <section class="flex flex-col gap-2">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.sound") }}</h2>
            <Segmented v-model="activeSound" :options="sounds" />
          </section>
        </template>

        <template v-else>
          <section class="flex flex-col gap-2">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.appearance") }}
            </h2>
            <Segmented v-model="activeTheme" :options="themes" />
          </section>

          <Separator class="bg-hq-border" />

          <section class="flex flex-col gap-2">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.language") }}
            </h2>
            <Segmented v-model="activeLocale" :options="locales" />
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
                class="cursor-text rounded-btn border border-hq-border/70 bg-hq-surface px-2 py-1.5 font-mono text-[10px] leading-relaxed break-all text-hq-text-muted select-text"
              >{{ dataPath }}</p>
            </div>
          </section>

          <Separator class="bg-hq-border" />

          <section class="flex flex-col gap-1">
            <h2 class="text-[11px] font-medium tracking-[0.08em] text-hq-text">{{ t("setting.about") }}
            </h2>
            <p class="text-[11px] text-hq-text-dim">{{ t("setting.aboutDesc") }}</p>
          </section>
        </template>
      </div>
    </ScrollArea>
  </div>
</template>
