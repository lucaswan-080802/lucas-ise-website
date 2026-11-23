#!/usr/bin/perl
# Builds ../index.html from index.src.html, inlining every @@assets/<file>@@ as a base64 data URI.
# @@photo:<slug>@@ becomes a data URI for assets/photos/<slug>.jpg|jpeg|png|webp when that file exists,
# or an empty string otherwise (the slide then shows its drawn illustration).
# An image used more than once is stored once: later <img> copies get a tiny placeholder and
# data-same="<file>", and a small script at the end copies the first image's data into them.
use strict; use warnings; use MIME::Base64; use File::Basename;
my $dir = dirname(__FILE__);
open my $in, '<:raw', "$dir/index.src.html" or die $!; local $/; my $html = <$in>; close $in;
my %seen;
$html =~ s{(<img\b[^>]*?\bsrc=")\@\@assets/([\w.\-]+)\@\@"}{
  my ($pre, $name) = ($1, $2);
  $seen{$name}++
    ? qq{${pre}data:image/gif;base64,R0lGODlhAQABAAAAACw=" data-same="$name"}
    : qq{${pre}} . uri($name) . qq{" data-asset="$name"};
}ge;
$html =~ s{\@\@assets/([\w.\-]+)\@\@}{ uri($1) }ge;   # anything else (CSS, links)
$html =~ s{\@\@photo:([\w\-]+)\@\@}{ photo($1) }ge;
$html =~ s{</body>}{<script>document.querySelectorAll('img[data-same]').forEach(function(i){var s=document.querySelector('img[data-asset="'+i.dataset.same+'"]');if(s)i.src=s.src;});</script>\n</body>};
sub mime { my $n = shift; return $n =~ /\.png$/ ? 'image/png' : $n =~ /\.jpe?g$/ ? 'image/jpeg' : $n =~ /\.webp$/ ? 'image/webp' : $n =~ /\.ttf$/ ? 'font/ttf' : 'image/svg+xml'; }
sub uri {
  my $f = "$dir/assets/$_[0]"; open my $fh, '<:raw', $f or die "missing $f"; my $d = <$fh>; close $fh;
  return "data:" . mime($_[0]) . ";base64," . encode_base64($d, '');
}
sub photo {
  for my $ext (qw(jpg jpeg png webp)) { return uri("photos/$_[0].$ext") if -e "$dir/assets/photos/$_[0].$ext"; }
  return '';
}
open my $out, '>:raw', "$dir/../index.html" or die $!; print $out $html; close $out;
print "built index.html (", length($html), " bytes)\n";
