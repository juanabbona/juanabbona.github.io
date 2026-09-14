import { DockAppIcon } from "../../../os/apps/icons";
import {
  aboutSubjectDescKey,
  aboutSubjectIconId,
  aboutSubjectNameKey,
  aboutSubjectVersion,
  type AboutSubjectId,
} from "../../../os/apps/about";
import { useLocale } from "../../../os/i18n";

type Props = {
  subject: AboutSubjectId;
};

/** Shared About panel used by every app and WanciOS itself. */
export function AboutApp({ subject }: Props) {
  const { t } = useLocale();
  const name = t(aboutSubjectNameKey(subject));
  const version = aboutSubjectVersion(subject);
  const description = t(aboutSubjectDescKey(subject));

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-8 text-center">
      <DockAppIcon
        appId={aboutSubjectIconId(subject)}
        className="h-16 w-16"
      />
      <h1 className="mt-4 text-base font-bold text-brand-brown">{name}</h1>
      <p className="mt-1 text-xs font-medium text-brand-orange/70">
        {t("about.version", { version })}
      </p>
      <p className="mt-3 max-w-[17rem] text-sm leading-snug text-brand-brown/70">
        {description}
      </p>
    </div>
  );
}
