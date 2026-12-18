#!/usr/bin/perl
# usage: perl build.pl <src.html> <out.html>  -- inlines every @@assets/<file>@@ as a base64 data URI
use strict; use warnings; use MIME::Base64; use File::Basename;
my $dir = dirname(__FILE__); my ($src,$out)=@ARGV;
open my $in,'<:raw',$src or die $!; local $/; my $html=<$in>; close $in;
$html =~ s{\@\@assets/([\w.\-]+)\@\@}{ uri($1) }ge;
sub uri { my $f="$dir/assets/$_[0]"; open my $fh,'<:raw',$f or die "missing $f"; my $d=<$fh>; close $fh;
  my $m=$_[0]=~/\.png$/?'image/png':$_[0]=~/\.ttf$/?'font/ttf':'application/octet-stream'; return "data:$m;base64,".encode_base64($d,''); }
open my $o,'>:raw',$out or die $!; print $o $html; close $o; print "built $out (",length($html)," bytes)\n";
