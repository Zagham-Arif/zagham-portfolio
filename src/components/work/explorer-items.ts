import { caseStudies } from 'lib/case-studies';
import { projects } from 'lib/data';
import { normalizeTech } from 'lib/skills';
import { slugFor } from 'lib/stack';
import { caseStudyPost, writingPath } from 'lib/writing';
import { getTranslations } from 'next-intl/server';
import type { ExplorerItem } from './WorkExplorer';

export async function explorerItems(locale: string): Promise<ExplorerItem[]> {
  const tc = await getTranslations({ locale, namespace: 'caseStudies' });

  return caseStudies.map(cs => {
    const project = projects.find(p => p.id === cs.projectId);
    const technologies = project?.technologies ?? [];
    const kpiLabels = tc.raw(`${cs.id}.kpis`) as string[];
    const post = caseStudyPost(cs.id);
    return {
      id: cs.id,
      href: post && writingPath(locale, post.slug),
      scenario: cs.scenario,
      category: tc(`${cs.id}.category`),
      title: tc(`${cs.id}.title`),
      result: tc(`${cs.id}.result`),
      problem: tc.raw(`${cs.id}.problem`),
      did: tc.raw(`${cs.id}.did`),
      changed: tc.raw(`${cs.id}.changed`),
      diagram: tc.raw(`${cs.id}.diagram`),
      kpis: cs.kpis.map((k, i) => ({ ...k, label: kpiLabels[i] })),
      technologies,
      tags: technologies.map(label => ({
        label,
        slug: slugFor(normalizeTech(label)),
      })),
    };
  });
}
