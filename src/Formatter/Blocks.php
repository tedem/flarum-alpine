<?php

namespace Tedem\Alpine\Formatter;

use s9e\TextFormatter\Configurator;

/** Spoiler and callout BBCodes, rendered as plain HTML the theme styles. */
class Blocks
{
    public function __invoke(Configurator $config): void
    {
        $bbcodes = $config->BBCodes;

        if (! isset($config->tags['SPOILER'])) {
            $bbcodes->addCustom(
                '[spoiler={TEXT1?}]{TEXT2}[/spoiler]',
                '<details class="AlpineSpoiler"><summary class="AlpineSpoiler-summary">'
                .'<xsl:choose><xsl:when test="@spoiler"><span class="AlpineSpoiler-title"><xsl:value-of select="@spoiler"/></span></xsl:when>'
                .'<xsl:otherwise><span class="AlpineSpoiler-label"></span></xsl:otherwise></xsl:choose>'
                .'</summary><div class="AlpineSpoiler-body"><xsl:apply-templates/></div></details>'
            );
        }

        foreach (['note', 'tip', 'warning'] as $type) {
            if (isset($config->tags[strtoupper($type)])) {
                continue;
            }

            $bbcodes->addCustom(
                "[$type]{TEXT}[/$type]",
                '<div class="AlpineCallout AlpineCallout--'.$type.'"><span class="AlpineCallout-label"></span>'
                .'<div class="AlpineCallout-body">{TEXT}</div></div>'
            );
        }
    }
}
