#!/usr/bin/perl
# Builds ../index.html from index.src.html, inlining every @@assets/<file>@@ as a base64 data URI (fonts, logo).
use strict; use warnings; use MIME::Base64; use File::Basename;
my $dir = dirname(__FILE__);
open my $in, '<:raw', "$dir/index.src.html" or die $!; local $/; my $html = <$in>; close $in;
$html =~ s{\@\@assets/([\w.\-]+)\@\@}{ uri($1) }ge;
sub uri {
  my $f = "$dir/assets/$_[0]"; open my $fh, '<:raw', $f or die "missing $f"; my $d = <$fh>; close $fh;
  my $mime = $_[0] =~ /\.png$/ ? 'image/png' : $_[0] =~ /\.ttf$/ ? 'font/ttf' : 'application/octet-stream';
  return "data:$mime;base64," . encode_base64($d, '');
}
open my $out, '>:raw', "$dir/../index.html" or die $!; print $out $html; close $out;
print "built index.html (", length($html), " bytes)\n";
