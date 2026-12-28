-- Read only. Run at least one minute after 112. No credentials in output.
select exists(select from cron.job where jobname='hlm-dinner-push-112' and active) as scheduled,
 exists(select from vault.secrets where name='HLM_VAPID112') as vapid_ready,
 (select count(*) from hlm112.devices) as devices,
 (select count(*) from hlm112.devices where welcome) as pending_welcome,
 (select count(*) from hlm112.devices where failures>0) as retrying,
 (select status from cron.job_run_details where jobid=(select jobid from cron.job where jobname='hlm-dinner-push-112') order by start_time desc limit 1) as last_cron;
