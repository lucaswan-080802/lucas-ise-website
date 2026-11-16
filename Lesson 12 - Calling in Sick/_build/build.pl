#!/usr/bin/perl
# Builds ../index.html from index.src.html, inlining every @@assets/<file>@@ as a base64 data URI.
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
$html =~ s{</body>}{<script>document.querySelectorAll('img[data-same]').forEach(function(i){var s=document.querySelector('img[data-asset="'+i.dataset.same+'"]');if(s)i.src=s.src;});</script>\n</body>};
sub uri {
  my $f = "$dir/assets/$_[0]"; open my $fh, '<:raw', $f or die "missing $f"; my $d = <$fh>; close $fh;
  my $mime = $_[0] =~ /\.png$/ ? 'image/png' : $_[0] =~ /\.jpe?g$/ ? 'image/jpeg' : $_[0] =~ /\.ttf$/ ? 'font/ttf' : 'image/svg+xml';
  return "data:$mime;base64," . encode_base64($d, '');
}
open my $out, '>:raw', "$dir/../index.html" or die $!; print $out $html; close $out;
print "built index.html (", length($html), " bytes)\n";
